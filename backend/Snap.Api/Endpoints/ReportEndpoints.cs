using System.Security.Claims;
using Microsoft.EntityFrameworkCore;
using Snap.Api.Models;
using Snap.Data;
using Snap.Domain;

namespace Snap.Api.Endpoints;

public static class ReportEndpoints
{
    public const int WeekCount = 8;

    public static void MapReportEndpoints(this WebApplication app)
    {
        // كم مهمة اكتملت في كل أسبوع من آخر 8 أسابيع؟ الأسبوع يبدأ الأحد بتوقيت UTC.
        app.MapGet("/api/projects/{projectId:int}/completed-by-week", async (
            int projectId,
            ClaimsPrincipal user,
            AppDbContext db) =>
        {
            if (await ProjectAccess.Deny(db, user, projectId, ProjectRole.Viewer) is { } denied)
            {
                return denied;
            }

            var today = DateOnly.FromDateTime(DateTime.UtcNow);
            var thisWeek = StartOfWeek(today);
            var firstWeek = thisWeek.AddDays(-7 * (WeekCount - 1));
            var since = new DateTimeOffset(firstWeek, TimeOnly.MinValue, TimeSpan.Zero);

            // السجل يعرف متى انتقلت كل مهمة إلى Done. نأخذ آخر مرة، ومن المهام
            // التي ما زالت مكتملة، فلا تُحسب مهمة أُعيد فتحها أو نُقلت مرتين.
            var completedAt = await db.Tasks
                .Where(t => t.ProjectId == projectId && t.Status == TaskItemStatus.Done)
                .Select(t => t.Activity
                    .Where(a => a.Type == ActivityType.Moved && a.NewValue == nameof(TaskItemStatus.Done))
                    .Max(a => (DateTimeOffset?)a.CreatedAt))
                .Where(time => time >= since)
                .ToListAsync();

            var counts = completedAt
                .CountBy(time => StartOfWeek(DateOnly.FromDateTime(time!.Value.UtcDateTime)))
                .ToDictionary();

            // نرسل الأسابيع الفارغة أيضًا، حتى لا يختفي أسبوع من الرسم
            return Results.Ok(Enumerable.Range(0, WeekCount)
                .Select(i => firstWeek.AddDays(7 * i))
                .Select(week => new CompletedWeekResponse(week, counts.GetValueOrDefault(week))));
        }).RequireAuthorization();
    }

    // DayOfWeek.Sunday قيمته 0
    private static DateOnly StartOfWeek(DateOnly date) => date.AddDays(-(int)date.DayOfWeek);
}
