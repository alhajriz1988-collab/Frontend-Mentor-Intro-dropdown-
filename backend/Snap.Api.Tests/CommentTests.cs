using System.Net;
using Snap.Api.Models;

namespace Snap.Api.Tests;

[Collection("api")]
public class CommentTests(SnapApi api)
{
    [Fact]
    public async Task A_comment_shows_its_author_and_is_counted_on_the_board()
    {
        var email = SnapApi.NewEmail();
        var owner = await api.LoggedInClient(new CookieContainer(), email);
        var project = await owner.CreateProject();
        var task = await owner.CreateTask(project.Id);

        var response = await owner.AddComment(task.Id, "  First\nSecond  ");

        Assert.Equal(HttpStatusCode.NoContent, response.StatusCode);
        var comment = (await owner.GetTask(task.Id)).Comments.Single();
        Assert.Equal((email, "First\nSecond"), (comment.Author, comment.Body));
        Assert.Equal(DateTimeOffset.UtcNow, comment.CreatedAt, TimeSpan.FromMinutes(1));
        Assert.Equal(1, (await owner.GetTasks(project.Id)).Single().CommentCount);
    }

    [Theory]
    [InlineData(0)]
    [InlineData(Comment.MaxBodyLength + 1)]
    public async Task A_comment_that_is_empty_or_too_long_is_rejected(int length)
    {
        var owner = await api.LoggedInClient();
        var task = await owner.CreateTask((await owner.CreateProject()).Id);

        var response = await owner.AddComment(task.Id, new string('x', length));

        Assert.Equal(HttpStatusCode.BadRequest, response.StatusCode);
        Assert.Empty((await owner.GetTask(task.Id)).Comments);
    }

    [Fact]
    public async Task A_viewer_can_read_comments_but_not_write_them()
    {
        var owner = await api.LoggedInClient();
        var project = await owner.CreateProject();
        var task = await owner.CreateTask(project.Id);
        await owner.AddComment(task.Id, "Hello");
        var viewer = await api.JoinedClient(owner, project.Id, ProjectRole.Viewer);

        var response = await viewer.AddComment(task.Id, "Hi");

        Assert.Equal(HttpStatusCode.Forbidden, response.StatusCode);
        var details = await viewer.GetTask(task.Id);
        Assert.False(details.CanComment);
        Assert.False(details.Comments.Single().CanDelete);
    }

    // من يحذف تعليقًا كتبه عضو؟
    [Theory]
    [InlineData("author", HttpStatusCode.NoContent)]
    [InlineData("owner", HttpStatusCode.NoContent)]
    [InlineData("other member", HttpStatusCode.Forbidden)]
    public async Task Only_the_author_or_the_owner_can_delete_a_comment(string who, HttpStatusCode expected)
    {
        var owner = await api.LoggedInClient();
        var project = await owner.CreateProject();
        var task = await owner.CreateTask(project.Id);
        var author = await api.JoinedClient(owner, project.Id, ProjectRole.Member);
        await author.AddComment(task.Id, "Hello");
        var client = who switch
        {
            "author" => author,
            "owner" => owner,
            _ => await api.JoinedClient(owner, project.Id, ProjectRole.Member),
        };
        var comment = (await client.GetTask(task.Id)).Comments.Single();

        var response = await client.DeleteAsync($"/api/tasks/{task.Id}/comments/{comment.Id}");

        Assert.Equal(expected, response.StatusCode);
        var allowed = expected == HttpStatusCode.NoContent;
        Assert.Equal(allowed, comment.CanDelete); // ما تعرضه الواجهة يطابق ما يسمح به الـ API
        Assert.Equal(allowed ? 0 : 1, (await owner.GetTask(task.Id)).Comments.Count);
    }

    [Fact]
    public async Task A_comment_cannot_be_deleted_through_another_task()
    {
        // عضو في مشروع غيره، ومالك لمشروعه. لا يستخدم مهمته هو ليحذف تعليق غيره.
        var owner = await api.LoggedInClient();
        var project = await owner.CreateProject();
        var task = await owner.CreateTask(project.Id);
        await owner.AddComment(task.Id, "Hello");
        var member = await api.JoinedClient(owner, project.Id, ProjectRole.Member);
        var comment = (await member.GetTask(task.Id)).Comments.Single();
        var ownTask = await member.CreateTask((await member.CreateProject()).Id);

        var response = await member.DeleteAsync($"/api/tasks/{ownTask.Id}/comments/{comment.Id}");

        Assert.Equal(HttpStatusCode.NotFound, response.StatusCode);
        Assert.Single((await owner.GetTask(task.Id)).Comments);
    }
}
