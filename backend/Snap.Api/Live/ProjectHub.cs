using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.SignalR;
using Snap.Api.Data;
using Snap.Api.Endpoints;
using Snap.Api.Models;

namespace Snap.Api.Live;

// Hub: اتصال يبقى مفتوحًا مع كل متصفح، فيستطيع الخادم أن يخبره بالتغييرات.
[Authorize]
public class ProjectHub(AppDbContext db) : Hub
{
    // يستدعيها المتصفح عند فتح مشروع، ليستقبل أخباره
    public async Task JoinProject(int projectId)
    {
        if (await ProjectAccess.Deny(db, Context.User!, projectId, ProjectRole.Viewer) is not null)
        {
            throw new HubException("Project not found.");
        }

        await Groups.AddToGroupAsync(Context.ConnectionId, GroupName(projectId));
    }

    // كل مشروع مجموعة. الرسالة إلى المجموعة تصل إلى كل من يفتح المشروع الآن.
    public static string GroupName(int projectId) => $"project-{projectId}";
}
