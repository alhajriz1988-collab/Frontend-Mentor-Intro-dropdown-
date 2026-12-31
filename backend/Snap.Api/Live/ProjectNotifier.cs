using Microsoft.AspNetCore.SignalR;

namespace Snap.Api.Live;

public class ProjectNotifier(IHubContext<ProjectHub> hub)
{
    // نقول «تغيّر شيء» دون إرسال البيانات. كل متصفح يطلبها من الـ API،
    // وهناك تُفحص صلاحيته من جديد. فمن أُزيل من المشروع لا تصله بياناته.
    public Task Changed(int projectId) =>
        hub.Clients.Group(ProjectHub.GroupName(projectId)).SendAsync("ProjectChanged");
}
