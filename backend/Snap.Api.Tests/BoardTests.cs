using System.Net;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.DependencyInjection;
using Snap.Api.Models;
using Snap.Data;
using Snap.Domain;

namespace Snap.Api.Tests;

[Collection("api")]
public class BoardTests(SnapApi api)
{
    [Theory]
    [InlineData(0, "D A B C")]
    [InlineData(1, "A D B C")]
    [InlineData(3, "A B C D")]
    [InlineData(99, "A B C D")] // رقم أكبر من العمود يعني آخره
    public async Task Move_reorders_a_column(int index, string expected)
    {
        var (client, projectId, tasks) = await ProjectWithTasks("A", "B", "C", "D");

        var response = await client.MoveTask(tasks[3].Id, TaskItemStatus.Todo, index);

        Assert.Equal(HttpStatusCode.NoContent, response.StatusCode);
        Assert.Equal(expected, await Column(client, projectId, TaskItemStatus.Todo));
    }

    [Fact]
    public async Task Move_puts_a_task_between_the_tasks_of_another_column()
    {
        var (client, projectId, tasks) = await ProjectWithTasks("A", "B", "C", "D");
        await client.MoveTask(tasks[0].Id, TaskItemStatus.InProgress, 0);
        await client.MoveTask(tasks[1].Id, TaskItemStatus.InProgress, 1);

        await client.MoveTask(tasks[2].Id, TaskItemStatus.InProgress, 1);

        Assert.Equal("A C B", await Column(client, projectId, TaskItemStatus.InProgress));
        Assert.Equal("D", await Column(client, projectId, TaskItemStatus.Todo));
    }

    [Fact]
    public async Task A_new_task_goes_to_the_end_of_todo()
    {
        var (client, projectId, tasks) = await ProjectWithTasks("A", "B", "C");
        await client.MoveTask(tasks[2].Id, TaskItemStatus.Todo, 0);
        await client.MoveTask(tasks[0].Id, TaskItemStatus.Done, 0);

        await client.CreateTask(projectId, "New");

        Assert.Equal("C B New", await Column(client, projectId, TaskItemStatus.Todo));
    }

    [Fact]
    public async Task Moves_at_the_same_moment_keep_the_order_valid()
    {
        var (client, projectId, tasks) = await ProjectWithTasks("A", "B", "C", "D", "E", "F", "G", "H");

        var responses = await Task.WhenAll(tasks.Select(t => client.MoveTask(t.Id, TaskItemStatus.Done, 0)));

        Assert.All(responses, r => Assert.Equal(HttpStatusCode.NoContent, r.StatusCode));
        using var scope = api.Services.CreateScope();
        var positions = await scope.ServiceProvider.GetRequiredService<AppDbContext>().Tasks
            .Where(t => t.ProjectId == projectId)
            .Select(t => t.Position)
            .Order()
            .ToListAsync();
        Assert.Equal(Enumerable.Range(0, 8), positions); // لا رقم مكرر ولا مفقود
    }

    [Theory]
    [InlineData("\"Todo\"", -1)]
    [InlineData("\"Archived\"", 0)]
    [InlineData("99", 0)]
    public async Task Move_rejects_invalid_input(string status, int index)
    {
        var (client, projectId, tasks) = await ProjectWithTasks("A");
        var json = $$"""{ "status": {{status}}, "index": {{index}} }""";

        var response = await client.PutAsync(
            $"/api/tasks/{tasks[0].Id}/position",
            new StringContent(json, System.Text.Encoding.UTF8, "application/json"));

        Assert.Equal(HttpStatusCode.BadRequest, response.StatusCode);
        Assert.Equal("A", await Column(client, projectId, TaskItemStatus.Todo));
    }

    private async Task<(HttpClient Client, int ProjectId, List<TaskResponse> Tasks)> ProjectWithTasks(
        params string[] titles)
    {
        var client = await api.LoggedInClient();
        var project = await client.CreateProject();
        foreach (var title in titles)
        {
            await client.CreateTask(project.Id, title);
        }

        return (client, project.Id, await client.GetTasks(project.Id));
    }

    // عناوين العمود من الأعلى إلى الأسفل، مثل "A B C"
    private static async Task<string> Column(HttpClient client, int projectId, TaskItemStatus status) =>
        string.Join(' ', (await client.GetTasks(projectId)).Where(t => t.Status == status).Select(t => t.Title));
}
