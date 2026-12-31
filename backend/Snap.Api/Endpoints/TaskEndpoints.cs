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
            if (!await OwnsProject(db, user, projectId))
            {
                return Results.NotFound();
            }

            var tasks = await db.Tasks
                .Where(t => t.ProjectId == projectId)
                .OrderBy(t => t.Id)
                .Select(t => new TaskResponse(t.Id, t.Title, t.IsDone))
                .ToListAsync();

            return Results.Ok(tasks);
        });

        projectTasks.MapPost("", async (
            int projectId,
            CreateTaskRequest request,
            ClaimsPrincipal user,
            AppDbContext db) =>
        {
            if (!await OwnsProject(db, user, projectId))
            {
                return Results.NotFound();
            }

            var task = new TaskItem { Title = request.Title.Trim(), ProjectId = projectId };
            db.Tasks.Add(task);
            await db.SaveChangesAsync();

            return Results.Created(
                $"/api/tasks/{task.Id}",
                new TaskResponse(task.Id, task.Title, task.IsDone));
        });

        // بقية العمليات يكفيها رقم المهمة
        var tasks = app.MapGroup("/api/tasks").RequireAuthorization();

        tasks.MapGet("/{id:int}", async (int id, ClaimsPrincipal user, AppDbContext db) =>
        {
            var task = await FindMyTask(db, user, id);

            return task is null
                ? Results.NotFound()
                : Results.Ok(new TaskResponse(task.Id, task.Title, task.IsDone));
        });

        tasks.MapPut("/{id:int}", async (
            int id,
            UpdateTaskRequest request,
            ClaimsPrincipal user,
            AppDbContext db) =>
        {
            var task = await FindMyTask(db, user, id);
            if (task is null)
            {
                return Results.NotFound();
            }

            task.Title = request.Title.Trim();
            task.IsDone = request.IsDone;
            await db.SaveChangesAsync();

            return Results.NoContent();
        });

        tasks.MapDelete("/{id:int}", async (int id, ClaimsPrincipal user, AppDbContext db) =>
        {
            var task = await FindMyTask(db, user, id);
            if (task is null)
            {
                return Results.NotFound();
            }

            db.Tasks.Remove(task);
            await db.SaveChangesAsync();

            return Results.NoContent();
        });
    }

    private static Task<bool> OwnsProject(AppDbContext db, ClaimsPrincipal user, int projectId) =>
        ProjectEndpoints.MyProjects(db, user).AnyAsync(p => p.Id == projectId);

    // المهمة لا تحمل صاحبها مباشرة، فنصل إليه عبر مشروعها
    private static Task<TaskItem?> FindMyTask(AppDbContext db, ClaimsPrincipal user, int id)
    {
        var userId = user.GetId();

        return db.Tasks.FirstOrDefaultAsync(t => t.Id == id && t.Project.OwnerId == userId);
    }
}
