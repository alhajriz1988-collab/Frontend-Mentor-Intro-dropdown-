using System.Security.Claims;
using Microsoft.EntityFrameworkCore;
using Snap.Api.Data;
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
            AppDbContext db) =>
        {
            if (await ProjectAccess.Deny(db, user, projectId, ProjectRole.Member) is { } denied)
            {
                return denied;
            }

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
            AppDbContext db) =>
        {
            var (task, denied) = await FindTask(db, user, id, ProjectRole.Member);
            if (task is null)
            {
                return denied;
            }

            task.Title = request.Title.Trim();
            await db.SaveChangesAsync();

            return Results.NoContent();
        });

        // نقل مهمة إلى عمود ومكان جديدين
        tasks.MapPut("/{id:int}/position", async (
            int id,
            MoveTaskRequest request,
            ClaimsPrincipal user,
            AppDbContext db) =>
        {
            var (task, denied) = await FindTask(db, user, id, ProjectRole.Member);
            if (task is null)
            {
                return denied;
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

            return Results.NoContent();
        });

        tasks.MapDelete("/{id:int}", async (int id, ClaimsPrincipal user, AppDbContext db) =>
        {
            var (task, denied) = await FindTask(db, user, id, ProjectRole.Member);
            if (task is null)
            {
                return denied;
            }

            db.Tasks.Remove(task);
            await db.SaveChangesAsync();

            return Results.NoContent();
        });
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
