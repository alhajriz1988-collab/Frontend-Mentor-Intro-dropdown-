using System.Net.Http.Json;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.DependencyInjection;
using Snap.Api.Models;
using Snap.Data;
using Snap.Domain;

namespace Snap.Api.Tests;

[Collection("api")]
public class ReportTests(SnapApi api)
{
    [Fact]
    public async Task Each_completed_task_is_counted_once_in_its_week()
    {
        var owner = await api.LoggedInClient();
        var project = await owner.CreateProject();
        var twoWeeksAgo = await owner.CreateTask(project.Id);
        var tooOld = await owner.CreateTask(project.Id);
        var movedTwice = await owner.CreateTask(project.Id);
        var reopened = await owner.CreateTask(project.Id);
        await owner.CreateTask(project.Id); // لم تكتمل

        await owner.MoveTask(twoWeeksAgo.Id, TaskItemStatus.Done, 0);
        await SetHistoryBack(twoWeeksAgo.Id, 14);
        await owner.MoveTask(tooOld.Id, TaskItemStatus.Done, 0);
        await SetHistoryBack(tooOld.Id, 70);
        await owner.MoveTask(movedTwice.Id, TaskItemStatus.Done, 0);
        await SetHistoryBack(movedTwice.Id, 14);
        await owner.MoveTask(movedTwice.Id, TaskItemStatus.Todo, 0);
        await owner.MoveTask(movedTwice.Id, TaskItemStatus.Done, 0);
        await owner.MoveTask(reopened.Id, TaskItemStatus.Done, 0);
        await owner.MoveTask(reopened.Id, TaskItemStatus.InProgress, 0);

        var weeks = await owner.GetFromJsonAsync<List<CompletedWeekResponse>>(
            $"/api/projects/{project.Id}/completed-by-week");

        Assert.Equal([0, 0, 0, 0, 0, 1, 0, 1], weeks!.Select(w => w.Count));
        Assert.All(weeks!, w => Assert.Equal(DayOfWeek.Sunday, w.WeekStart.DayOfWeek));
    }

    // لا ننتظر أسبوعين فعلًا، بل نعدّل وقت السجل في قاعدة الاختبارات
    private async Task SetHistoryBack(int taskId, int days)
    {
        using var scope = api.Services.CreateScope();
        await scope.ServiceProvider.GetRequiredService<AppDbContext>().TaskActivities
            .Where(a => a.TaskId == taskId)
            .ExecuteUpdateAsync(set => set.SetProperty(a => a.CreatedAt, a => a.CreatedAt.AddDays(-days)));
    }
}
