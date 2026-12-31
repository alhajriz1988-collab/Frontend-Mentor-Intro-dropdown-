using System.Net;
using System.Net.Http.Json;
using Microsoft.AspNetCore.Hosting;
using Microsoft.AspNetCore.Mvc.Testing;
using Microsoft.AspNetCore.Mvc.Testing.Handlers;
using Microsoft.Data.SqlClient;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.Configuration;
using Microsoft.Extensions.DependencyInjection;
using Snap.Api.Models;
using Snap.Data;
using Snap.Domain;

namespace Snap.Api.Tests;

// يشغّل الـ API الحقيقي داخل الاختبارات، دون منفذ ودون متصفح.
// يستخدم نفس الخادم المكتوب في appsettings، لكن بقاعدة منفصلة اسمها SnapTests.
public class SnapApi : WebApplicationFactory<Program>, IAsyncLifetime
{
    private const string TestDatabase = "SnapTests";

    protected override void ConfigureWebHost(IWebHostBuilder builder)
    {
        builder.UseEnvironment("Development");
        builder.ConfigureServices((context, services) =>
        {
            var connection = new SqlConnectionStringBuilder(
                context.Configuration.GetConnectionString("Default"))
            {
                InitialCatalog = TestDatabase,
            };

            // هذا الإعداد يأتي بعد إعداد Program.cs فيحل محله
            services.AddDbContext<AppDbContext>(options =>
                options.UseSqlServer(connection.ConnectionString));
        });
    }

    // قبل الاختبارات: قاعدة جديدة فارغة، تُبنى بنفس ملفات الـ migration
    async Task IAsyncLifetime.InitializeAsync()
    {
        await DeleteTestDatabase();

        using var scope = Services.CreateScope();
        await scope.ServiceProvider.GetRequiredService<AppDbContext>().Database.MigrateAsync();
    }

    // بعد الاختبارات: نحذفها
    async Task IAsyncLifetime.DisposeAsync()
    {
        await DeleteTestDatabase();
        await DisposeAsync();
    }

    // متصفح جديد بحساب جديد. كل عميل يحتفظ بالـ cookie الخاص به.
    public Task<HttpClient> LoggedInClient() => LoggedInClient(new CookieContainer());

    // نمرر cookies من الخارج حين نحتاج استخدامها في اتصال SignalR أيضًا
    public async Task<HttpClient> LoggedInClient(CookieContainer cookies, string? email = null)
    {
        var client = CreateDefaultClient(new CookieContainerHandler(cookies));
        var response = await client.PostAsJsonAsync(
            "/api/auth/register",
            new RegisterRequest(email ?? NewEmail(), "correct horse"));
        response.EnsureSuccessStatusCode();

        return client;
    }

    // مستخدم جديد انضم إلى المشروع بهذا الدور
    public async Task<HttpClient> JoinedClient(HttpClient owner, int projectId, ProjectRole role)
    {
        var client = await LoggedInClient();
        var invitation = await owner.Invite(projectId, role);
        (await client.Accept(invitation.Token)).EnsureSuccessStatusCode();

        return client;
    }

    // بريد مختلف كل مرة، حتى لا تتداخل الاختبارات
    public static string NewEmail() => $"{Guid.NewGuid():N}@example.com";

    private async Task DeleteTestDatabase()
    {
        using var scope = Services.CreateScope();
        var database = scope.ServiceProvider.GetRequiredService<AppDbContext>().Database;

        // حماية: لا نحذف أبدًا إلا قاعدة الاختبارات
        var name = database.GetDbConnection().Database;
        if (name != TestDatabase)
        {
            throw new InvalidOperationException($"Refusing to delete database '{name}'.");
        }

        await database.EnsureDeletedAsync();
    }
}

// كل صنف يحمل [Collection("api")] يشترك في نسخة واحدة من SnapApi
[CollectionDefinition("api")]
public class ApiCollection : ICollectionFixture<SnapApi>;
