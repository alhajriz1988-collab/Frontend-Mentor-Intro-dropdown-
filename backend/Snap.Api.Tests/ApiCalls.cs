using System.Net.Http.Json;
using Snap.Api.Models;
using Snap.Domain;

namespace Snap.Api.Tests;

// اختصارات للطلبات التي تتكرر في الاختبارات
public static class ApiCalls
{
    public static async Task<ProjectResponse> CreateProject(this HttpClient client, string name = "Website")
    {
        var response = await client.PostAsJsonAsync("/api/projects", new CreateProjectRequest(name));
        response.EnsureSuccessStatusCode();

        return (await response.Content.ReadFromJsonAsync<ProjectResponse>())!;
    }

    public static async Task<TaskResponse> CreateTask(this HttpClient client, int projectId, string title = "Buy domain")
    {
        var response = await client.PostAsJsonAsync(
            $"/api/projects/{projectId}/tasks",
            new CreateTaskRequest(title));
        response.EnsureSuccessStatusCode();

        return (await response.Content.ReadFromJsonAsync<TaskResponse>())!;
    }

    public static Task<HttpResponseMessage> MoveTask(
        this HttpClient client,
        int taskId,
        TaskItemStatus status,
        int index) =>
        client.PutAsJsonAsync($"/api/tasks/{taskId}/position", new MoveTaskRequest(status, index));

    public static Task<HttpResponseMessage> SetDueDate(this HttpClient client, int taskId, DateOnly? dueDate) =>
        client.PutAsJsonAsync($"/api/tasks/{taskId}/due-date", new SetDueDateRequest(dueDate));

    public static Task<HttpResponseMessage> AddComment(this HttpClient client, int taskId, string body) =>
        client.PostAsJsonAsync($"/api/tasks/{taskId}/comments", new CreateCommentRequest(body));

    public static async Task<TaskDetailsResponse> GetTask(this HttpClient client, int taskId) =>
        (await client.GetFromJsonAsync<TaskDetailsResponse>($"/api/tasks/{taskId}"))!;

    public static async Task<NewInvitationResponse> Invite(this HttpClient owner, int projectId, ProjectRole role)
    {
        var response = await owner.PostAsJsonAsync(
            $"/api/projects/{projectId}/invitations",
            new InviteRequest(role));
        response.EnsureSuccessStatusCode();

        return (await response.Content.ReadFromJsonAsync<NewInvitationResponse>())!;
    }

    public static Task<HttpResponseMessage> Accept(this HttpClient client, string token) =>
        client.PostAsync($"/api/invitations/{token}/accept", null);

    public static async Task<List<MemberResponse>> GetMembers(this HttpClient client, int projectId) =>
        (await client.GetFromJsonAsync<List<MemberResponse>>($"/api/projects/{projectId}/members"))!;

    public static async Task<List<ProjectResponse>> GetProjects(this HttpClient client) =>
        (await client.GetFromJsonAsync<List<ProjectResponse>>("/api/projects"))!;

    public static async Task<List<TaskResponse>> GetTasks(this HttpClient client, int projectId) =>
        (await client.GetFromJsonAsync<List<TaskResponse>>($"/api/projects/{projectId}/tasks"))!;
}
