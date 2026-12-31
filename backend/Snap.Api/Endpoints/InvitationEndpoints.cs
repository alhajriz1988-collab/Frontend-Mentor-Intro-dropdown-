using System.Buffers.Text;
using System.Security.Claims;
using System.Security.Cryptography;
using System.Text;
using Microsoft.EntityFrameworkCore;
using Snap.Api.Live;
using Snap.Api.Models;
using Snap.Data;
using Snap.Domain;

namespace Snap.Api.Endpoints;

public static class InvitationEndpoints
{
    public static void MapInvitationEndpoints(this WebApplication app)
    {
        // إدارة الدعوات، للمالك فقط
        var manage = app.MapGroup("/api/projects/{projectId:int}/invitations").RequireAuthorization();

        manage.MapGet("", async (int projectId, ClaimsPrincipal user, AppDbContext db) =>
        {
            if (await ProjectAccess.Deny(db, user, projectId, ProjectRole.Owner) is { } denied)
            {
                return denied;
            }

            var list = await Valid(db)
                .Where(i => i.ProjectId == projectId)
                .OrderBy(i => i.Id)
                .Select(i => new InvitationResponse(i.Id, i.Role, i.ExpiresAt))
                .ToListAsync();

            return Results.Ok(list);
        });

        manage.MapPost("", async (
            int projectId,
            InviteRequest request,
            ClaimsPrincipal user,
            AppDbContext db) =>
        {
            if (await ProjectAccess.Deny(db, user, projectId, ProjectRole.Owner) is { } denied)
            {
                return denied;
            }

            // 32 بايتًا عشوائيًا: يستحيل تخمينها
            var token = Base64Url.EncodeToString(RandomNumberGenerator.GetBytes(32));
            var invitation = new Invitation
            {
                ProjectId = projectId,
                TokenHash = Hash(token),
                Role = request.Role,
                ExpiresAt = DateTimeOffset.UtcNow + Invitation.Lifetime,
            };
            db.Invitations.Add(invitation);
            await db.SaveChangesAsync();

            return Results.Ok(
                new NewInvitationResponse(invitation.Id, invitation.Role, invitation.ExpiresAt, token));
        });

        // إلغاء دعوة
        manage.MapDelete("/{id:int}", async (int projectId, int id, ClaimsPrincipal user, AppDbContext db) =>
        {
            if (await ProjectAccess.Deny(db, user, projectId, ProjectRole.Owner) is { } denied)
            {
                return denied;
            }

            var deleted = await db.Invitations
                .Where(i => i.Id == id && i.ProjectId == projectId)
                .ExecuteDeleteAsync();

            return deleted == 0 ? Results.NotFound() : Results.NoContent();
        });

        // استخدام الدعوة، لأي مستخدم مسجل يحمل الرابط
        var join = app.MapGroup("/api/invitations/{token}").RequireAuthorization();

        join.MapGet("", async (string token, AppDbContext db) =>
        {
            var hash = Hash(token);
            var preview = await Valid(db)
                .Where(i => i.TokenHash == hash)
                .Select(i => new InvitationPreview(i.Project.Name, i.Role))
                .FirstOrDefaultAsync();

            return preview is null ? Results.NotFound() : Results.Ok(preview);
        });

        join.MapPost("/accept", async (
            string token,
            ClaimsPrincipal user,
            AppDbContext db,
            ProjectNotifier notifier) =>
        {
            var hash = Hash(token);
            var invitation = await Valid(db)
                .AsNoTracking()
                .FirstOrDefaultAsync(i => i.TokenHash == hash);
            if (invitation is null)
            {
                return Results.NotFound();
            }

            // عضو أصلًا: لا نغيّر دوره ولا نستهلك الدعوة
            var userId = user.GetId();
            if (await db.ProjectMembers.AnyAsync(m => m.ProjectId == invitation.ProjectId && m.UserId == userId))
            {
                return Results.Ok(new JoinedResponse(invitation.ProjectId));
            }

            // الدعوة لشخص واحد. إن ضغط اثنان معًا فالحذف ينجح لواحد فقط.
            // Transaction: إما أن تُحذف الدعوة ويُضاف العضو معًا، أو لا يحدث شيء.
            await using var transaction = await db.Database.BeginTransactionAsync();
            var deleted = await db.Invitations.Where(i => i.Id == invitation.Id).ExecuteDeleteAsync();
            if (deleted == 0)
            {
                return Results.NotFound();
            }

            db.ProjectMembers.Add(new ProjectMember
            {
                ProjectId = invitation.ProjectId,
                UserId = userId,
                Role = invitation.Role,
            });
            await db.SaveChangesAsync();
            await transaction.CommitAsync();
            await notifier.Changed(invitation.ProjectId);

            return Results.Ok(new JoinedResponse(invitation.ProjectId));
        });
    }

    private static IQueryable<Invitation> Valid(AppDbContext db) =>
        db.Invitations.Where(i => i.ExpiresAt > DateTimeOffset.UtcNow);

    // الرمز عشوائي وطويل، فتكفيه SHA-256. كلمات المرور تحتاج خوارزمية أبطأ، ويتولاها Identity.
    private static string Hash(string token) =>
        Convert.ToHexString(SHA256.HashData(Encoding.UTF8.GetBytes(token)));
}
