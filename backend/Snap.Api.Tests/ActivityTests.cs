using System.Net;
using System.Net.Http.Json;
using Snap.Api.Models;
using Snap.Domain;

namespace Snap.Api.Tests;

[Collection("api")]
public class ActivityTests(SnapApi api)
{
    [Fact]
    public async Task Changes_are_recorded_with_who_made_them()
    {
        var ownerEmail = SnapApi.NewEmail();
        var owner = await api.LoggedInClient(new CookieContainer(), ownerEmail);
        var project = await owner.CreateProject();
        var task = await owner.CreateTask(project.Id, "Old");
        var member = await api.JoinedClient(owner, project.Id, ProjectRole.Member);
        var memberEmail = (await member.GetMembers(project.Id)).Single(m => m.IsYou).Email;

        await member.MoveTask(task.Id, TaskItemStatus.Done, 0);
        await owner.PutAsJsonAsync($"/api/tasks/{task.Id}", new UpdateTaskRequest("New", "Old"));

        var activity = (await owner.GetTask(task.Id)).Activity;
        Assert.Equal(
            [
                (ownerEmail, ActivityType.Renamed, "Old", "New"),
                (memberEmail, ActivityType.Moved, "Todo", "Done"),
                (ownerEmail, ActivityType.Created, null, null),
            ],
            activity.Select(a => (a.Actor, a.Type, a.OldValue, a.NewValue)));
    }

    [Fact]
    public async Task The_activity_type_is_sent_as_text()
    {
        var owner = await api.LoggedInClient();
        var task = await owner.CreateTask((await owner.CreateProject()).Id);

        // نفحص النص نفسه كما يصل إلى المتصفح
        var json = await owner.GetStringAsync($"/api/tasks/{task.Id}");

        Assert.Contains("\"type\":\"Created\"", json);
    }

    [Fact]
    public async Task What_did_not_change_is_not_recorded()
    {
        var owner = await api.LoggedInClient();
        var project = await owner.CreateProject();
        var task = await owner.CreateTask(project.Id, "First");
        await owner.CreateTask(project.Id, "Second");

        await owner.MoveTask(task.Id, TaskItemStatus.Todo, 1); // ترتيب داخل العمود نفسه
        await owner.PutAsJsonAsync($"/api/tasks/{task.Id}", new UpdateTaskRequest("First", "First"));
        await owner.PutAsJsonAsync($"/api/tasks/{task.Id}", new UpdateTaskRequest("Late", "Outdated")); // مرفوض

        Assert.Equal(ActivityType.Created, (await owner.GetTask(task.Id)).Activity.Single().Type);
    }

    [Fact]
    public async Task A_task_and_a_project_with_history_can_be_deleted()
    {
        var owner = await api.LoggedInClient();
        var project = await owner.CreateProject();
        var first = await owner.CreateTask(project.Id);
        var second = await owner.CreateTask(project.Id);
        await owner.AddComment(first.Id, "Hello");
        await owner.AddComment(second.Id, "Hello");

        var deleteTask = await owner.DeleteAsync($"/api/tasks/{first.Id}");
        var deleteProject = await owner.DeleteAsync($"/api/projects/{project.Id}");

        Assert.Equal(HttpStatusCode.NoContent, deleteTask.StatusCode);
        Assert.Equal(HttpStatusCode.NoContent, deleteProject.StatusCode);
    }
}
