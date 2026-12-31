using System.Security.Claims;
using Microsoft.EntityFrameworkCore;
using Snap.Api.Data;
using Snap.Api.Models;

namespace Snap.Api.Endpoints;

public static class ProjectEndpoints
{
    public static void MapProjectEndpoints(this WebApplication app)
    {
        var projects = app.MapGroup("/api/projects").RequireAuthorization();

        // عرض مشاريعي
        projects.MapGet("", async (ClaimsPrincipal user, AppDbContext db) =>
            await ToResponses(MyProjects(db, user).OrderBy(p => p.Id)).ToListAsync());

        // عرض مشروع واحد
        projects.MapGet("/{id:int}", async (int id, ClaimsPrincipal user, AppDbContext db) =>
        {
            var project = await ToResponses(MyProjects(db, user).Where(p => p.Id == id))
                .FirstOrDefaultAsync();

            // مشروع غيري يرجع 404 مثل غير الموجود، فلا نكشف أنه موجود
            return project is null ? Results.NotFound() : Results.Ok(project);
        });

        // إنشاء مشروع
        projects.MapPost("", async (CreateProjectRequest request, ClaimsPrincipal user, AppDbContext db) =>
        {
            var project = new Project { Name = request.Name.Trim(), OwnerId = user.GetId() };
            db.Projects.Add(project);
            await db.SaveChangesAsync();

            return Results.Created(
                $"/api/projects/{project.Id}",
                new ProjectResponse(project.Id, project.Name, TaskCount: 0, DoneCount: 0));
        });

        // حذف مشروع. قاعدة البيانات تحذف مهامه معه (Cascade)
        projects.MapDelete("/{id:int}", async (int id, ClaimsPrincipal user, AppDbContext db) =>
        {
            var project = await MyProjects(db, user).FirstOrDefaultAsync(p => p.Id == id);
            if (project is null)
            {
                return Results.NotFound();
            }

            db.Projects.Remove(project);
            await db.SaveChangesAsync();

            return Results.NoContent();
        });
    }

    // كل عملية تبدأ من هنا، فلا تصل أبدًا إلى مشروع مستخدم آخر
    public static IQueryable<Project> MyProjects(AppDbContext db, ClaimsPrincipal user)
    {
        var userId = user.GetId();

        return db.Projects.Where(p => p.OwnerId == userId);
    }

    // العدّ يتم داخل SQL Server، دون جلب المهام نفسها
    private static IQueryable<ProjectResponse> ToResponses(IQueryable<Project> projects) =>
        projects.Select(p => new ProjectResponse(
            p.Id,
            p.Name,
            p.Tasks.Count,
            p.Tasks.Count(t => t.Status == TaskItemStatus.Done)));
}
