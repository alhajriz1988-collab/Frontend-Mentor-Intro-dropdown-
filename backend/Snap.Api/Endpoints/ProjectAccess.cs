using System.Security.Claims;
using Microsoft.EntityFrameworkCore;
using Snap.Api.Data;
using Snap.Api.Models;

namespace Snap.Api.Endpoints;

// المكان الوحيد الذي يقرر: هل يُسمح لهذا المستخدم بهذه العملية في هذا المشروع؟
public static class ProjectAccess
{
    // ترجع null إن كان مسموحًا، وإلا ترجع رد الرفض
    public static async Task<IResult?> Deny(
        AppDbContext db,
        ClaimsPrincipal user,
        int projectId,
        ProjectRole required)
    {
        var userId = user.GetId();
        var role = await db.ProjectMembers
            .Where(m => m.ProjectId == projectId && m.UserId == userId)
            .Select(m => (ProjectRole?)m.Role)
            .FirstOrDefaultAsync();

        // ليس عضوًا: 404، فلا نكشف أن المشروع موجود
        if (role is null)
        {
            return Results.NotFound();
        }

        // عضو لكن دوره لا يكفي: 403، فهو يعرف المشروع أصلًا
        if (role < required)
        {
            return Results.Problem(
                statusCode: StatusCodes.Status403Forbidden,
                detail: "Your role in this project does not allow this.");
        }

        return null;
    }

    // ترجع المهمة إن كان دور المستخدم يسمح، وإلا ترجع رد الرفض
    public static async Task<(TaskItem? Task, IResult? Denied)> FindTask(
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

        var denied = await Deny(db, user, task.ProjectId, required);

        return denied is null ? (task, null) : (null, denied);
    }
}
