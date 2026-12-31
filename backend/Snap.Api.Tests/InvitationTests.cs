using System.Net;
using System.Net.Http.Json;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.DependencyInjection;
using Snap.Api.Models;
using Snap.Data;
using Snap.Domain;

namespace Snap.Api.Tests;

[Collection("api")]
public class InvitationTests(SnapApi api)
{
    [Fact]
    public async Task Accepting_joins_the_project_with_the_invited_role()
    {
        var owner = await api.LoggedInClient();
        var project = await owner.CreateProject("Website");
        var invitation = await owner.Invite(project.Id, ProjectRole.Member);
        var guest = await api.LoggedInClient();

        var preview = await guest.GetFromJsonAsync<InvitationPreview>($"/api/invitations/{invitation.Token}");
        await guest.Accept(invitation.Token);

        Assert.Equal(new InvitationPreview("Website", ProjectRole.Member), preview);
        Assert.Equal(ProjectRole.Member, (await guest.GetProjects()).Single().Role);
    }

    [Fact]
    public async Task An_invitation_works_once_even_when_two_people_accept_together()
    {
        var owner = await api.LoggedInClient();
        var project = await owner.CreateProject();
        var invitation = await owner.Invite(project.Id, ProjectRole.Member);
        var first = await api.LoggedInClient();
        var second = await api.LoggedInClient();

        var responses = await Task.WhenAll(first.Accept(invitation.Token), second.Accept(invitation.Token));

        Assert.Equal(
            [HttpStatusCode.OK, HttpStatusCode.NotFound],
            responses.Select(r => r.StatusCode).Order());
        Assert.Equal(2, (await owner.GetMembers(project.Id)).Count); // المالك وواحد فقط
    }

    [Fact]
    public async Task The_owner_opening_their_own_link_keeps_their_role_and_the_invitation()
    {
        var owner = await api.LoggedInClient();
        var project = await owner.CreateProject();
        var invitation = await owner.Invite(project.Id, ProjectRole.Viewer);

        await owner.Accept(invitation.Token);

        Assert.Equal(ProjectRole.Owner, (await owner.GetProjects()).Single().Role);
        var guest = await api.LoggedInClient();
        Assert.Equal(HttpStatusCode.OK, (await guest.Accept(invitation.Token)).StatusCode);
    }

    [Fact]
    public async Task A_revoked_invitation_stops_working()
    {
        var owner = await api.LoggedInClient();
        var project = await owner.CreateProject();
        var invitation = await owner.Invite(project.Id, ProjectRole.Member);

        await owner.DeleteAsync($"/api/projects/{project.Id}/invitations/{invitation.Id}");

        var guest = await api.LoggedInClient();
        Assert.Equal(HttpStatusCode.NotFound, (await guest.Accept(invitation.Token)).StatusCode);
    }

    [Fact]
    public async Task An_expired_invitation_stops_working()
    {
        var owner = await api.LoggedInClient();
        var project = await owner.CreateProject();
        var invitation = await owner.Invite(project.Id, ProjectRole.Member);
        using (var scope = api.Services.CreateScope())
        {
            // لا ننتظر 7 أيام، بل نغيّر التاريخ في القاعدة
            var db = scope.ServiceProvider.GetRequiredService<AppDbContext>();
            await db.Invitations
                .Where(i => i.Id == invitation.Id)
                .ExecuteUpdateAsync(set => set.SetProperty(i => i.ExpiresAt, DateTimeOffset.UtcNow.AddMinutes(-1)));
        }

        var guest = await api.LoggedInClient();
        Assert.Equal(HttpStatusCode.NotFound, (await guest.Accept(invitation.Token)).StatusCode);
        Assert.Equal(
            HttpStatusCode.NotFound,
            (await guest.GetAsync($"/api/invitations/{invitation.Token}")).StatusCode);
    }

    [Fact]
    public async Task Nobody_can_be_invited_as_owner()
    {
        var owner = await api.LoggedInClient();
        var project = await owner.CreateProject();

        var response = await owner.PostAsJsonAsync(
            $"/api/projects/{project.Id}/invitations",
            new InviteRequest(ProjectRole.Owner));

        Assert.Equal(HttpStatusCode.BadRequest, response.StatusCode);
    }

    [Fact]
    public async Task A_visitor_must_log_in_before_accepting()
    {
        var response = await api.CreateClient().Accept("any-token");

        Assert.Equal(HttpStatusCode.Unauthorized, response.StatusCode);
    }
}
