using System.Security.Claims;
using Microsoft.EntityFrameworkCore;
using Snap.Api.Live;
using Snap.Api.Models;
using Snap.Data;
using Snap.Domain;

namespace Snap.Api.Endpoints;

public static class CommentEndpoints
{
    // عرض التعليقات يأتي مع تفاصيل المهمة في TaskEndpoints
    public static void MapCommentEndpoints(this WebApplication app)
    {
        var comments = app.MapGroup("/api/tasks/{taskId:int}/comments").RequireAuthorization();

        comments.MapPost("", async (
            int taskId,
            CreateCommentRequest request,
            ClaimsPrincipal user,
            AppDbContext db,
            ProjectNotifier notifier) =>
        {
            var (task, denied) = await ProjectAccess.FindTask(db, user, taskId, ProjectRole.Member);
            if (task is null)
            {
                return denied;
            }

            db.Comments.Add(new Comment
            {
                TaskId = taskId,
                AuthorId = user.GetId(), // من الـ cookie، فلا يستطيع أحد الكتابة باسم غيره
                Body = request.Body.Trim(),
                CreatedAt = DateTimeOffset.UtcNow,
            });
            await db.SaveChangesAsync();
            await notifier.Changed(task.ProjectId);

            return Results.NoContent();
        });

        comments.MapDelete("/{id:int}", async (
            int taskId,
            int id,
            ClaimsPrincipal user,
            AppDbContext db,
            ProjectNotifier notifier) =>
        {
            var (task, denied) = await ProjectAccess.FindTask(db, user, taskId, ProjectRole.Member);
            if (task is null)
            {
                return denied;
            }

            var comment = await db.Comments.FirstOrDefaultAsync(c => c.Id == id && c.TaskId == taskId);
            if (comment is null)
            {
                return Results.NotFound();
            }

            // تعليقي أحذفه أنا، وتعليق غيري يحذفه المالك فقط
            if (comment.AuthorId != user.GetId()
                && await ProjectAccess.Deny(db, user, task.ProjectId, ProjectRole.Owner) is { } notOwner)
            {
                return notOwner;
            }

            await db.Comments.Where(c => c.Id == id).ExecuteDeleteAsync();
            await notifier.Changed(task.ProjectId);

            return Results.NoContent();
        });
    }
}
