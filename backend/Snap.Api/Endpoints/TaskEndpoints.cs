using System.Security.Claims;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Storage;
using Snap.Api.Data;
using Snap.Api.Live;
using Snap.Api.Models;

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
                .Select(t => new TaskResponse(t.Id, t.Title, t.Status))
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
            };
            db.Tasks.Add(task);
            await db.SaveChangesAsync();
            await transaction.CommitAsync();
            await notifier.Changed(projectId);

            return Results.Created(
                $"/api/tasks/{task.Id}",
                new TaskResponse(task.Id, task.Title, task.Status));
        });

        // بقية العمليات يكفيها رقم المهمة
        var tasks = app.MapGroup("/api/tasks").RequireAuthorization();

        tasks.MapGet("/{id:int}", async (int id, ClaimsPrincipal user, AppDbContext db) =>
        {
            var (task, denied) = await FindTask(db, user, id, ProjectRole.Viewer);

            return task is null
                ? denied
                : Results.Ok(new TaskResponse(task.Id, task.Title, task.Status));
        });

        tasks.MapPut("/{id:int}", async (
            int id,
            UpdateTaskRequest request,
            ClaimsPrincipal user,
            AppDbContext db,
            ProjectNotifier notifier) =>
        {
            var (task, denied) = await FindTask(db, user, id, ProjectRole.Member);
            if (task is null)
            {
                return denied;
            }

            // نعدّل فقط إن كان العنوان ما زال كما رآه المستخدم.
            // الفحص والتعديل أمر SQL واحد، فلا يدخل بينهما تعديل آخر.
            var title = request.Title.Trim();
            var updated = await db.Tasks
                .Where(t => t.Id == id && t.Title == request.OriginalTitle)
                .ExecuteUpdateAsync(set => set.SetProperty(t => t.Title, title));
            if (updated == 0)
            {
                return Results.Problem(
                    statusCode: StatusCodes.Status409Conflict,
                    detail: "Someone else changed this task. Check it, then save again.");
            }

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
            var (task, denied) = await FindTask(db, user, id, ProjectRole.Member);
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

        tasks.MapDelete("/{id:int}", async (
            int id,
            ClaimsPrincipal user,
            AppDbContext db,
            ProjectNotifier notifier) =>
        {
            var (task, denied) = await FindTask(db, user, id, ProjectRole.Member);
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

    // ترجع المهمة إن كان دور المستخدم يسمح، وإلا ترجع رد الرفض
    private static async Task<(TaskItem? Task, IResult? Denied)> FindTask(
        AppDbContext db,
        ClaimsPrincipal user,
        int id,
        ProjectRole required)
    {
        var task = await db.Tasks.FindAsync(id);
        if (task is null)
        {
            return (null, Results.NotFound());
        }

        var denied = await ProjectAccess.Deny(db, user, task.ProjectId, required);

        return denied is null ? (task, null) : (null, denied);
    }
}
