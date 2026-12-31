using System.Security.Claims;
using Microsoft.EntityFrameworkCore;
using Snap.Api.Live;
using Snap.Api.Models;
using Snap.Data;
using Snap.Domain;

namespace Snap.Api.Endpoints;

public static class ProjectEndpoints
{
    public static void MapProjectEndpoints(this WebApplication app)
    {
        var projects = app.MapGroup("/api/projects").RequireAuthorization();

        // المشاريع التي أنا عضو فيها
        projects.MapGet("", async (ClaimsPrincipal user, AppDbContext db) =>
            await ToResponses(MyMemberships(db, user).OrderBy(m => m.ProjectId)).ToListAsync());

        // عرض مشروع واحد
        projects.MapGet("/{id:int}", async (int id, ClaimsPrincipal user, AppDbContext db) =>
        {
            var project = await ToResponses(MyMemberships(db, user).Where(m => m.ProjectId == id))
                .FirstOrDefaultAsync();

            // مشروع لست عضوًا فيه يرجع 404 مثل غير الموجود، فلا نكشف أنه موجود
            return project is null ? Results.NotFound() : Results.Ok(project);
        });

        // إنشاء مشروع. من ينشئه يصبح مالكه.
        projects.MapPost("", async (CreateProjectRequest request, ClaimsPrincipal user, AppDbContext db) =>
        {
            var project = new Project
            {
                Name = request.Name.Trim(),
                Members = [new ProjectMember { UserId = user.GetId(), Role = ProjectRole.Owner }],
            };
            db.Projects.Add(project);
            await db.SaveChangesAsync();

            return Results.Created(
                $"/api/projects/{project.Id}",
                new ProjectResponse(project.Id, project.Name, TaskCount: 0, DoneCount: 0, ProjectRole.Owner));
        });

        // حذف مشروع، للمالك فقط. قاعدة البيانات تحذف مهامه وأعضاءه ودعواته معه (Cascade)
        projects.MapDelete("/{id:int}", async (
            int id,
            ClaimsPrincipal user,
            AppDbContext db,
            ProjectNotifier notifier) =>
        {
            if (await ProjectAccess.Deny(db, user, id, ProjectRole.Owner) is { } denied)
            {
                return denied;
            }

            await db.Projects.Where(p => p.Id == id).ExecuteDeleteAsync();
            await notifier.Changed(id);

            return Results.NoContent();
        });
    }

    // نبدأ من العضويات، فلا يظهر إلا ما أنا عضو فيه
    private static IQueryable<ProjectMember> MyMemberships(AppDbContext db, ClaimsPrincipal user)
    {
        var userId = user.GetId();

        return db.ProjectMembers.Where(m => m.UserId == userId);
    }

    // العدّ يتم داخل SQL Server، دون جلب المهام نفسها
    private static IQueryable<ProjectResponse> ToResponses(IQueryable<ProjectMember> memberships) =>
        memberships.Select(m => new ProjectResponse(
            m.ProjectId,
            m.Project.Name,
            m.Project.Tasks.Count,
            m.Project.Tasks.Count(t => t.Status == TaskItemStatus.Done),
            m.Role));
}
