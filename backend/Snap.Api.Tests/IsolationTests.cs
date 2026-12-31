using System.Net;
using System.Net.Http.Json;
using Snap.Api.Models;

namespace Snap.Api.Tests;

// أهم اختبارات المشروع: لا أحد يصل إلى بيانات غيره.
// أضف سطرًا إلى Endpoints مع كل عملية جديدة على المشاريع أو المهام.
[Collection("api")]
public class IsolationTests(SnapApi api)
{
    public static TheoryData<string, string> Endpoints => new()
    {
        { "GET", "/api/projects/{project}" },
        { "DELETE", "/api/projects/{project}" },
        { "GET", "/api/projects/{project}/tasks" },
        { "POST", "/api/projects/{project}/tasks" },
        { "GET", "/api/tasks/{task}" },
        { "PUT", "/api/tasks/{task}" },
        { "PUT", "/api/tasks/{task}/position" },
        { "PUT", "/api/tasks/{task}/due-date" },
        { "DELETE", "/api/tasks/{task}" },
        { "GET", "/api/projects/{project}/completed-by-week" },
        { "POST", "/api/tasks/{task}/comments" },
        { "DELETE", "/api/tasks/{task}/comments/{comment}" },
        { "GET", "/api/projects/{project}/members" },
        { "PUT", "/api/projects/{project}/members/{member}" },
        { "DELETE", "/api/projects/{project}/members/{member}" },
        { "GET", "/api/projects/{project}/invitations" },
        { "POST", "/api/projects/{project}/invitations" },
        { "DELETE", "/api/projects/{project}/invitations/{invitation}" },
    };

    [Theory]
    [MemberData(nameof(Endpoints))]
    public async Task Another_user_gets_not_found_and_changes_nothing(string method, string path)
    {
        var owner = await api.LoggedInClient();
        var project = await owner.CreateProject();
        var task = await owner.CreateTask(project.Id);
        (await owner.AddComment(task.Id, "Secret")).EnsureSuccessStatusCode();
        var commentId = (await owner.GetTask(task.Id)).Comments.Single().Id;
        var before = await owner.GetTasks(project.Id);
        var ownerId = (await owner.GetMembers(project.Id)).Single().UserId;
        var invitation = await owner.Invite(project.Id, ProjectRole.Viewer);
        var stranger = await api.LoggedInClient();

        var response = await stranger.SendAsync(
            BuildRequest(method, path, project.Id, task.Id, ownerId, invitation.Id, commentId));

        Assert.Equal(HttpStatusCode.NotFound, response.StatusCode);
        Assert.Equal(before, await owner.GetTasks(project.Id));
        Assert.Single(await owner.GetMembers(project.Id));
    }

    [Theory]
    [MemberData(nameof(Endpoints))]
    public async Task A_visitor_must_log_in_first(string method, string path)
    {
        var response = await api.CreateClient().SendAsync(BuildRequest(method, path, 1, 1, "x", 1, 1));

        Assert.Equal(HttpStatusCode.Unauthorized, response.StatusCode);
    }

    [Fact]
    public async Task The_project_list_shows_only_my_projects()
    {
        var owner = await api.LoggedInClient();
        await owner.CreateProject();
        var stranger = await api.LoggedInClient();

        Assert.Empty(await stranger.GetProjects());
    }

    private static HttpRequestMessage BuildRequest(
        string method,
        string path,
        int projectId,
        int taskId,
        string memberId,
        int invitationId,
        int commentId)
    {
        var url = path
            .Replace("{project}", $"{projectId}")
            .Replace("{task}", $"{taskId}")
            .Replace("{member}", memberId)
            .Replace("{invitation}", $"{invitationId}")
            .Replace("{comment}", $"{commentId}");
        var request = new HttpRequestMessage(new HttpMethod(method), url);
        if (method is "POST" or "PUT")
        {
            // محتوى صحيح، حتى يكون سبب الرفض هو الملكية لا التحقق من المدخلات
            request.Content = JsonContent.Create(new { Title = "Hacked", OriginalTitle = "Buy domain", Status = "Done", Index = 0, Role = "Member", Body = "Hacked", DueDate = "2027-01-05" });
        }

        return request;
    }
}
