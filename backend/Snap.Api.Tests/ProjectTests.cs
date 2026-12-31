using System.Net;
using System.Net.Http.Json;
using Snap.Api.Models;

namespace Snap.Api.Tests;

[Collection("api")]
public class ProjectTests(SnapApi api)
{
    [Fact]
    public async Task List_shows_how_many_tasks_are_done()
    {
        var client = await api.LoggedInClient();
        var project = await client.CreateProject("Website");
        var task = await client.CreateTask(project.Id);
        await client.CreateTask(project.Id);
        await client.PutAsJsonAsync($"/api/tasks/{task.Id}", new UpdateTaskRequest(task.Title, IsDone: true));

        var projects = await client.GetProjects();

        Assert.Equal([new ProjectResponse(project.Id, "Website", TaskCount: 2, DoneCount: 1)], projects);
    }

    [Theory]
    [InlineData("")]
    [InlineData("   ")]
    [InlineData(null)]
    public async Task Create_rejects_a_blank_name(string? name)
    {
        var client = await api.LoggedInClient();

        var response = await client.PostAsJsonAsync("/api/projects", new CreateProjectRequest(name!));

        Assert.Equal(HttpStatusCode.BadRequest, response.StatusCode);
        Assert.Empty(await client.GetProjects());
    }

    [Fact]
    public async Task Delete_removes_the_project_and_its_tasks()
    {
        var client = await api.LoggedInClient();
        var project = await client.CreateProject();
        var task = await client.CreateTask(project.Id);

        var response = await client.DeleteAsync($"/api/projects/{project.Id}");

        Assert.Equal(HttpStatusCode.NoContent, response.StatusCode);
        Assert.Empty(await client.GetProjects());
        Assert.Equal(HttpStatusCode.NotFound, (await client.GetAsync($"/api/tasks/{task.Id}")).StatusCode);
    }
}
