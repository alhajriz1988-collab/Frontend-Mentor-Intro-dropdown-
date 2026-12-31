using System.Net;
using System.Net.Http.Json;
using Snap.Api.Models;
using Snap.Domain;

namespace Snap.Api.Tests;

[Collection("api")]
public class TaskTests(SnapApi api)
{
    [Fact]
    public async Task Create_trims_the_title_and_saves_the_task()
    {
        var client = await api.LoggedInClient();
        var project = await client.CreateProject();

        var created = await client.CreateTask(project.Id, "  شراء النطاق  ");

        Assert.Equal([new TaskResponse(created.Id, "شراء النطاق", TaskItemStatus.Todo, null, 0)], await client.GetTasks(project.Id));
    }

    [Theory]
    [InlineData(0, HttpStatusCode.BadRequest)]
    [InlineData(1, HttpStatusCode.Created)]
    [InlineData(200, HttpStatusCode.Created)]
    [InlineData(201, HttpStatusCode.BadRequest)]
    public async Task Create_checks_the_title_length(int length, HttpStatusCode expected)
    {
        var client = await api.LoggedInClient();
        var project = await client.CreateProject();

        var response = await client.PostAsJsonAsync(
            $"/api/projects/{project.Id}/tasks",
            new CreateTaskRequest(new string('a', length)));

        Assert.Equal(expected, response.StatusCode);
    }

    [Fact]
    public async Task Update_changes_only_the_title()
    {
        var client = await api.LoggedInClient();
        var project = await client.CreateProject();
        var task = await client.CreateTask(project.Id, "Old");

        await client.MoveTask(task.Id, TaskItemStatus.Done, 0);

        await client.PutAsJsonAsync($"/api/tasks/{task.Id}", new UpdateTaskRequest("New", "Old"));

        Assert.Equal([new TaskResponse(task.Id, "New", TaskItemStatus.Done, null, 0)], await client.GetTasks(project.Id));
    }

    [Fact]
    public async Task Update_is_rejected_when_someone_else_changed_the_title()
    {
        var client = await api.LoggedInClient();
        var project = await client.CreateProject();
        var task = await client.CreateTask(project.Id, "Old");
        await client.PutAsJsonAsync($"/api/tasks/{task.Id}", new UpdateTaskRequest("First", "Old"));

        // يحاول الثاني الحفظ وهو ما زال يرى "Old"
        var response = await client.PutAsJsonAsync($"/api/tasks/{task.Id}", new UpdateTaskRequest("Second", "Old"));

        Assert.Equal(HttpStatusCode.Conflict, response.StatusCode);
        Assert.Equal("First", (await client.GetTasks(project.Id)).Single().Title);
    }

    [Fact]
    public async Task Delete_removes_only_that_task()
    {
        var client = await api.LoggedInClient();
        var project = await client.CreateProject();
        var first = await client.CreateTask(project.Id);
        var second = await client.CreateTask(project.Id);

        await client.DeleteAsync($"/api/tasks/{first.Id}");

        Assert.Equal([second], await client.GetTasks(project.Id));
    }
}
