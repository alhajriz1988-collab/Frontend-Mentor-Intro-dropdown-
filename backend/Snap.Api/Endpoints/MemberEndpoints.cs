using System.Security.Claims;
using Microsoft.EntityFrameworkCore;
using Snap.Api.Live;
using Snap.Api.Models;
using Snap.Data;
using Snap.Domain;

namespace Snap.Api.Endpoints;

public static class MemberEndpoints
{
    public static void MapMemberEndpoints(this WebApplication app)
    {
        var members = app.MapGroup("/api/projects/{projectId:int}/members").RequireAuthorization();

        members.MapGet("", async (int projectId, ClaimsPrincipal user, AppDbContext db) =>
        {
            if (await ProjectAccess.Deny(db, user, projectId, ProjectRole.Viewer) is { } denied)
            {
                return denied;
            }

            var userId = user.GetId();
            var list = await db.ProjectMembers
                .Where(m => m.ProjectId == projectId)
                .OrderBy(m => m.User.Email)
                .Select(m => new MemberResponse(m.UserId, m.User.Email!, m.Role, m.UserId == userId))
                .ToListAsync();

            return Results.Ok(list);
        });

        // تغيير دور عضو
        members.MapPut("/{memberId}", async (
            int projectId,
            string memberId,
            ChangeRoleRequest request,
            ClaimsPrincipal user,
            AppDbContext db,
            ProjectNotifier notifier) =>
        {
            if (await ProjectAccess.Deny(db, user, projectId, ProjectRole.Owner) is { } denied)
            {
                return denied;
            }

            var member = await db.ProjectMembers.FindAsync(projectId, memberId);
            if (member is null)
            {
                return Results.NotFound();
            }

            if (member.Role == ProjectRole.Owner)
            {
                return OwnerMustStay();
            }

            member.Role = request.Role;
            await db.SaveChangesAsync();
            await notifier.Changed(projectId);

            return Results.NoContent();
        });

        // إزالة عضو. المالك يزيل أي عضو، وأي عضو يستطيع أن يغادر بنفسه.
        members.MapDelete("/{memberId}", async (
            int projectId,
            string memberId,
            ClaimsPrincipal user,
            AppDbContext db,
            ProjectNotifier notifier) =>
        {
            var required = memberId == user.GetId() ? ProjectRole.Viewer : ProjectRole.Owner;
            if (await ProjectAccess.Deny(db, user, projectId, required) is { } denied)
            {
                return denied;
            }

            var member = await db.ProjectMembers.FindAsync(projectId, memberId);
            if (member is null)
            {
                return Results.NotFound();
            }

            if (member.Role == ProjectRole.Owner)
            {
                return OwnerMustStay();
            }

            db.ProjectMembers.Remove(member);
            await db.SaveChangesAsync();
            await notifier.Changed(projectId);

            return Results.NoContent();
        });
    }

    // حتى لا يبقى مشروع بلا مالك
    private static IResult OwnerMustStay() => Results.Problem(
        statusCode: StatusCodes.Status403Forbidden,
        detail: "The owner cannot be changed or removed.");
}
