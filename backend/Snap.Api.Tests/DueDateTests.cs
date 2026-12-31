using System.Net;
using System.Net.Http.Json;
using Snap.Api.Models;

namespace Snap.Api.Tests;

[Collection("api")]
public class DueDateTests(SnapApi api)
{
    [Fact]
    public async Task A_due_date_can_be_set_changed_and_removed()
    {
        var owner = await api.LoggedInClient();
        var project = await owner.CreateProject();
        var task = await owner.CreateTask(project.Id);

        await owner.SetDueDate(task.Id, new DateOnly(2027, 1, 5));
        await owner.SetDueDate(task.Id, new DateOnly(2027, 2, 1));
        await owner.SetDueDate(task.Id, new DateOnly(2027, 2, 1)); // لم يتغير شيء، فلا يُسجل
        Assert.Equal(new DateOnly(2027, 2, 1), (await owner.GetTasks(project.Id)).Single().DueDate);
        var response = await owner.SetDueDate(task.Id, null);

        Assert.Equal(HttpStatusCode.NoContent, response.StatusCode);
        var details = await owner.GetTask(task.Id);
        Assert.Null(details.DueDate);
        Assert.Equal(
            [("2027-02-01", null), ("2027-01-05", "2027-02-01"), (null, "2027-01-05")],
            details.Activity
                .Where(a => a.Type == ActivityType.DueDateChanged)
                .Select(a => (a.OldValue, a.NewValue)));
    }

    [Theory]
    [InlineData("0002-01-05")]
    [InlineData("2101-01-01")]
    [InlineData("2027-02-30")]
    [InlineData("soon")]
    public async Task An_unreasonable_date_is_rejected(string dueDate)
    {
        var owner = await api.LoggedInClient();
        var task = await owner.CreateTask((await owner.CreateProject()).Id);

        var response = await owner.PutAsJsonAsync($"/api/tasks/{task.Id}/due-date", new { dueDate });

        Assert.Equal(HttpStatusCode.BadRequest, response.StatusCode);
    }
}
