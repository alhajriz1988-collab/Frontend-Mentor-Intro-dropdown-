using System.Security.Claims;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Storage;
using Snap.Api.Live;
using Snap.Api.Models;
using Snap.Data;
using Snap.Domain;

namespace Snap.Api.Endpoints;

public static class TaskEndpoints
{
    public static void MapTaskEndpoints(this WebApplication app)
    {
        // العرض والإضافة يحتاجان معرفة المشروع
        var projectTasks = app.MapGroup("/api/projects/{projectId:int}/tasks").RequireAuthorization();

        projectTasks.MapGet("", async (int projectId, ClaimsPrincipal user, AppDbContext db) =>
        {
            if (await ProjectAccess.Deny(db, user, projectId, ProjectRole.Viewer) is { } denied)
            {
                return denied;
            }

            var tasks = await db.Tasks
                .Where(t => t.ProjectId == projectId)
                .OrderBy(t => t.Position)
                .ThenBy(t => t.Id)
                .Select(t => new TaskResponse(t.Id, t.Title, t.Status, t.DueDate, t.Comments.Count))
                .ToListAsync();

            return Results.Ok(tasks);
        });

        projectTasks.MapPost("", async (
            int projectId,
            CreateTaskRequest request,
            ClaimsPrincipal user,
            AppDbContext db,
            ProjectNotifier notifier) =>
        {
            if (await ProjectAccess.Deny(db, user, projectId, ProjectRole.Member) is { } denied)
            {
                return denied;
            }

            await using var transaction = await LockBoard(db, projectId);

            // المهمة الجديدة تنزل في آخر عمود Todo
            var lastPosition = await db.Tasks
                .Where(t => t.ProjectId == projectId && t.Status == TaskItemStatus.Todo)
                .MaxAsync(t => (int?)t.Position);

            var task = new TaskItem
            {
                Title = request.Title.Trim(),
                ProjectId = projectId,
                Status = TaskItemStatus.Todo,
                Position = lastPosition + 1 ?? 0,
                Activity = [Activity(user, ActivityType.Created)],
            };
            db.Tasks.Add(task);
            await db.SaveChangesAsync();
            await transaction.CommitAsync();
            await notifier.Changed(projectId);

            return Results.Created(
                $"/api/tasks/{task.Id}",
                new TaskResponse(task.Id, task.Title, task.Status, DueDate: null, CommentCount: 0));
        });

        // بقية العمليات يكفيها رقم المهمة
        var tasks = app.MapGroup("/api/tasks").RequireAuthorization();

        tasks.MapGet("/{id:int}", async (int id, ClaimsPrincipal user, AppDbContext db) =>
        {
            var (task, denied) = await ProjectAccess.FindTask(db, user, id, ProjectRole.Viewer);
            if (task is null)
            {
                return denied;
            }

            var userId = user.GetId();
            var membership = await db.ProjectMembers
                .Where(m => m.ProjectId == task.ProjectId && m.UserId == userId)
                .Select(m => new { m.Role, ProjectName = m.Project.Name })
                .FirstOrDefaultAsync();
            if (membership is null)
            {
                return Results.NotFound(); // أُزيل من المشروع قبل لحظة
            }

            var isOwner = membership.Role == ProjectRole.Owner;
            var canEdit = membership.Role >= ProjectRole.Member;

            var comments = await db.Comments
                .Where(c => c.TaskId == id)
                .OrderBy(c => c.Id)
                .Select(c => new CommentResponse(
                    c.Id,
                    c.Author.Email!,
                    c.Body,
                    c.CreatedAt,
                    isOwner || (canEdit && c.AuthorId == userId)))
                .ToListAsync();

            var activity = await db.TaskActivities
                .Where(a => a.TaskId == id)
                .OrderByDescending(a => a.Id) // الأحدث أولًا
                .Select(a => new ActivityResponse(
                    a.Id,
                    a.Actor.Email!,
                    a.Type,
                    a.OldValue,
                    a.NewValue,
                    a.CreatedAt))
                .ToListAsync();

            return Results.Ok(new TaskDetailsResponse(
                task.Id,
                task.Title,
                task.Status,
                task.DueDate,
                task.ProjectId,
                membership.ProjectName,
                canEdit,
                comments,
                activity));
        });

        tasks.MapPut("/{id:int}", async (
            int id,
            UpdateTaskRequest request,
            ClaimsPrincipal user,
            AppDbContext db,
            ProjectNotifier notifier) =>
        {
            var (task, denied) = await ProjectAccess.FindTask(db, user, id, ProjectRole.Member);
            if (task is null)
            {
                return denied;
            }

            // نعدّل فقط إن كان العنوان ما زال كما رآه المستخدم.
            // الفحص والتعديل أمر SQL واحد، فلا يدخل بينهما تعديل آخر.
            var title = request.Title.Trim();
            await using var transaction = await db.Database.BeginTransactionAsync();
            var updated = await db.Tasks
                .Where(t => t.Id == id && t.Title == request.OriginalTitle)
                .ExecuteUpdateAsync(set => set.SetProperty(t => t.Title, title));
            if (updated == 0)
            {
                return Results.Problem(
                    statusCode: StatusCodes.Status409Conflict,
                    detail: "Someone else changed this task. Check it, then save again.");
            }

            if (title != request.OriginalTitle)
            {
                var activity = Activity(user, ActivityType.Renamed, request.OriginalTitle, title);
                activity.TaskId = id;
                db.TaskActivities.Add(activity);
                await db.SaveChangesAsync();
            }

            await transaction.CommitAsync();
            await notifier.Changed(task.ProjectId);

            return Results.NoContent();
        });

        // نقل مهمة إلى عمود ومكان جديدين
        tasks.MapPut("/{id:int}/position", async (
            int id,
            MoveTaskRequest request,
            ClaimsPrincipal user,
            AppDbContext db,
            ProjectNotifier notifier) =>
        {
            var (task, denied) = await ProjectAccess.FindTask(db, user, id, ProjectRole.Member);
            if (task is null)
            {
                return denied;
            }

            await using var transaction = await LockBoard(db, task.ProjectId);

            // ربما تغيّرت المهمة أو حُذفت ونحن ننتظر دورنا
            await db.Entry(task).ReloadAsync();
            if (db.Entry(task).State == EntityState.Detached)
            {
                return Results.NotFound();
            }

            // مهام العمود المطلوب بترتيبها، دون المهمة التي ننقلها
            var column = await db.Tasks
                .Where(t => t.ProjectId == task.ProjectId && t.Status == request.Status && t.Id != id)
                .OrderBy(t => t.Position)
                .ThenBy(t => t.Id)
                .ToListAsync();

            // ندخلها في مكانها، ثم نعيد ترقيم العمود: 0، 1، 2...
            column.Insert(Math.Min(request.Index, column.Count), task);
            if (task.Status != request.Status) // الترتيب داخل العمود لا يهم السجل
            {
                task.Activity.Add(Activity(
                    user,
                    ActivityType.Moved,
                    task.Status.ToString(),
                    request.Status.ToString()));
            }

            task.Status = request.Status;
            for (var position = 0; position < column.Count; position++)
            {
                column[position].Position = position;
            }

            // كل التغييرات تُحفظ معًا أو لا يُحفظ منها شيء
            await db.SaveChangesAsync();
            await transaction.CommitAsync();
            await notifier.Changed(task.ProjectId);

            return Results.NoContent();
        });

        // تحديد موعد المهمة أو إزالته
        tasks.MapPut("/{id:int}/due-date", async (
            int id,
            SetDueDateRequest request,
            ClaimsPrincipal user,
            AppDbContext db,
            ProjectNotifier notifier) =>
        {
            var (task, denied) = await ProjectAccess.FindTask(db, user, id, ProjectRole.Member);
            if (task is null)
            {
                return denied;
            }

            await using var transaction = await LockBoard(db, task.ProjectId);
            await db.Entry(task).ReloadAsync();
            if (db.Entry(task).State == EntityState.Detached)
            {
                return Results.NotFound();
            }

            if (task.DueDate != request.DueDate)
            {
                // "O" تكتب التاريخ بالشكل 2027-01-05، والواجهة تنسقه
                task.Activity.Add(Activity(
                    user,
                    ActivityType.DueDateChanged,
                    task.DueDate?.ToString("O"),
                    request.DueDate?.ToString("O")));
                task.DueDate = request.DueDate;
            }

            await db.SaveChangesAsync();
            await transaction.CommitAsync();
            await notifier.Changed(task.ProjectId);

            return Results.NoContent();
        });

        tasks.MapDelete("/{id:int}", async (
            int id,
            ClaimsPrincipal user,
            AppDbContext db,
            ProjectNotifier notifier) =>
        {
            var (task, denied) = await ProjectAccess.FindTask(db, user, id, ProjectRole.Member);
            if (task is null)
            {
                return denied;
            }

            await using var transaction = await LockBoard(db, task.ProjectId);
            await db.Tasks.Where(t => t.Id == id).ExecuteDeleteAsync();
            await transaction.CommitAsync();
            await notifier.Changed(task.ProjectId);

            return Results.NoContent();
        });
    }

    // نقلتان في اللحظة نفسها قد تعطيان مهمتين الرقم نفسه.
    // لذلك نقفل صف المشروع: من يصل ثانيًا ينتظر حتى ينتهي الأول (CommitAsync).
    private static async Task<IDbContextTransaction> LockBoard(AppDbContext db, int projectId)
    {
        var transaction = await db.Database.BeginTransactionAsync();
        await db.Projects
            .FromSql($"SELECT * FROM Projects WITH (UPDLOCK) WHERE Id = {projectId}")
            .AsNoTracking()
            .ToListAsync();

        return transaction;
    }

    // سطر جديد في سجل المهمة. يُحفظ مع التغيير نفسه، فلا يوجد تغيير بلا سطر ولا سطر بلا تغيير.
    private static TaskActivity Activity(
        ClaimsPrincipal user,
        ActivityType type,
        string? oldValue = null,
        string? newValue = null) => new()
        {
            ActorId = user.GetId(),
            Type = type,
            OldValue = oldValue,
            NewValue = newValue,
            CreatedAt = DateTimeOffset.UtcNow,
        };
}
