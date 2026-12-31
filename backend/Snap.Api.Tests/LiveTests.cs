using System.Net;
using Microsoft.AspNetCore.Http.Connections;
using Microsoft.AspNetCore.Mvc.Testing.Handlers;
using Microsoft.AspNetCore.SignalR;
using Microsoft.AspNetCore.SignalR.Client;
using Snap.Api.Models;

namespace Snap.Api.Tests;

[Collection("api")]
public class LiveTests(SnapApi api)
{
    [Fact]
    public async Task People_in_the_project_hear_about_a_change()
    {
        var cookies = new CookieContainer();
        var owner = await api.LoggedInClient(cookies);
        var project = await owner.CreateProject();
        var task = await owner.CreateTask(project.Id);
        await using var connection = await Connect(cookies);
        var changed = new TaskCompletionSource();
        connection.On("ProjectChanged", () => changed.TrySetResult());
        await connection.InvokeAsync("JoinProject", project.Id);

        await owner.MoveTask(task.Id, TaskItemStatus.Done, 0);

        await changed.Task.WaitAsync(TimeSpan.FromSeconds(5)); // يفشل الاختبار إن لم تصل الرسالة
    }

    [Fact]
    public async Task A_stranger_cannot_listen_to_a_project()
    {
        var owner = await api.LoggedInClient();
        var project = await owner.CreateProject();
        var cookies = new CookieContainer();
        await api.LoggedInClient(cookies);
        await using var connection = await Connect(cookies);

        await Assert.ThrowsAsync<HubException>(() => connection.InvokeAsync("JoinProject", project.Id));
    }

    [Fact]
    public async Task A_visitor_cannot_connect()
    {
        var error = await Assert.ThrowsAsync<HttpRequestException>(() => Connect(new CookieContainer()));

        Assert.Equal(HttpStatusCode.Unauthorized, error.StatusCode);
    }

    private async Task<HubConnection> Connect(CookieContainer cookies)
    {
        var connection = new HubConnectionBuilder()
            .WithUrl(new Uri(api.Server.BaseAddress, "/api/hub"), options =>
            {
                // خادم الاختبارات يعمل في الذاكرة دون شبكة، فنستخدم أبسط طريقة اتصال
                options.Transports = HttpTransportType.LongPolling;
                options.HttpMessageHandlerFactory = _ => new CookieContainerHandler(cookies)
                {
                    InnerHandler = api.Server.CreateHandler(),
                };
            })
            .Build();
        await connection.StartAsync();

        return connection;
    }
}
