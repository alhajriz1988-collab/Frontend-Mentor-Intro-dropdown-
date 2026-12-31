using System.Net;
using System.Net.Http.Json;
using Snap.Api.Models;
using Snap.Domain;

namespace Snap.Api.Tests;

// ما الذي يستطيع كل دور فعله؟
[Collection("api")]
public class RoleTests(SnapApi api)
{
    [Theory]
    [InlineData(ProjectRole.Viewer, HttpStatusCode.Forbidden)]
    [InlineData(ProjectRole.Member, HttpStatusCode.Created)]
    public async Task Only_members_can_add_tasks(ProjectRole role, HttpStatusCode expected)
    {
        var owner = await api.LoggedInClient();
        var project = await owner.CreateProject();
        var client = await api.JoinedClient(owner, project.Id, role);

        var response = await client.PostAsJsonAsync(
            $"/api/projects/{project.Id}/tasks",
            new CreateTaskRequest("New"));

        Assert.Equal(expected, response.StatusCode);
    }

    [Theory]
    [InlineData(ProjectRole.Viewer, HttpStatusCode.Forbidden)]
    [InlineData(ProjectRole.Member, HttpStatusCode.NoContent)]
    public async Task Only_members_can_change_tasks(ProjectRole role, HttpStatusCode expected)
    {
        var owner = await api.LoggedInClient();
        var project = await owner.CreateProject();
        var task = await owner.CreateTask(project.Id);
        var client = await api.JoinedClient(owner, project.Id, role);

        var rename = await client.PutAsJsonAsync($"/api/tasks/{task.Id}", new UpdateTaskRequest("New", task.Title));
        var move = await client.MoveTask(task.Id, TaskItemStatus.Done, 0);
        var setDueDate = await client.SetDueDate(task.Id, new DateOnly(2027, 1, 5));
        var delete = await client.DeleteAsync($"/api/tasks/{task.Id}");

        Assert.Equal(
            [expected, expected, expected, expected],
            [rename.StatusCode, move.StatusCode, setDueDate.StatusCode, delete.StatusCode]);
    }

    [Fact]
    public async Task A_viewer_can_read_the_board()
    {
        var owner = await api.LoggedInClient();
        var project = await owner.CreateProject();
        var task = await owner.CreateTask(project.Id);

        var viewer = await api.JoinedClient(owner, project.Id, ProjectRole.Viewer);

        Assert.Equal([task], await viewer.GetTasks(project.Id));
        Assert.Equal(ProjectRole.Viewer, (await viewer.GetProjects()).Single().Role);
    }

    [Theory]
    [InlineData("DELETE", "/api/projects/{project}")]
    [InlineData("GET", "/api/projects/{project}/invitations")]
    [InlineData("POST", "/api/projects/{project}/invitations")]
    [InlineData("PUT", "/api/projects/{project}/members/{owner}")]
    [InlineData("DELETE", "/api/projects/{project}/members/{owner}")]
    public async Task Only_the_owner_can_manage_the_project(string method, string path)
    {
        var owner = await api.LoggedInClient();
        var project = await owner.CreateProject();
        var ownerId = (await owner.GetMembers(project.Id)).Single().UserId;
        var member = await api.JoinedClient(owner, project.Id, ProjectRole.Member);
        var request = new HttpRequestMessage(
            new HttpMethod(method),
            path.Replace("{project}", $"{project.Id}").Replace("{owner}", ownerId))
        {
            Content = JsonContent.Create(new { Role = "Member" }),
        };

        var response = await member.SendAsync(request);

        Assert.Equal(HttpStatusCode.Forbidden, response.StatusCode);
    }

    [Fact]
    public async Task A_role_change_takes_effect_immediately()
    {
        var owner = await api.LoggedInClient();
        var project = await owner.CreateProject();
        var client = await api.JoinedClient(owner, project.Id, ProjectRole.Member);
        var memberId = (await client.GetMembers(project.Id)).Single(m => m.IsYou).UserId;

        var change = await owner.PutAsJsonAsync(
            $"/api/projects/{project.Id}/members/{memberId}",
            new ChangeRoleRequest(ProjectRole.Viewer));

        Assert.Equal(HttpStatusCode.NoContent, change.StatusCode);
        var add = await client.PostAsJsonAsync($"/api/projects/{project.Id}/tasks", new CreateTaskRequest("New"));
        Assert.Equal(HttpStatusCode.Forbidden, add.StatusCode);
    }

    [Theory]
    [InlineData(true)] // المالك يزيل العضو
    [InlineData(false)] // العضو يغادر بنفسه
    public async Task A_removed_member_loses_access(bool removedByOwner)
    {
        var owner = await api.LoggedInClient();
        var project = await owner.CreateProject();
        var client = await api.JoinedClient(owner, project.Id, ProjectRole.Viewer);
        var memberId = (await client.GetMembers(project.Id)).Single(m => m.IsYou).UserId;

        var remove = await (removedByOwner ? owner : client).DeleteAsync(
            $"/api/projects/{project.Id}/members/{memberId}");

        Assert.Equal(HttpStatusCode.NoContent, remove.StatusCode);
        Assert.Empty(await client.GetProjects());
        Assert.Equal(HttpStatusCode.NotFound, (await client.GetAsync($"/api/projects/{project.Id}")).StatusCode);
    }

    [Fact]
    public async Task The_owner_cannot_leave_or_change_their_own_role()
    {
        var owner = await api.LoggedInClient();
        var project = await owner.CreateProject();
        var url = $"/api/projects/{project.Id}/members/{(await owner.GetMembers(project.Id)).Single().UserId}";

        var leave = await owner.DeleteAsync(url);
        var change = await owner.PutAsJsonAsync(url, new ChangeRoleRequest(ProjectRole.Viewer));

        Assert.Equal(HttpStatusCode.Forbidden, leave.StatusCode);
        Assert.Equal(HttpStatusCode.Forbidden, change.StatusCode);
    }
}
