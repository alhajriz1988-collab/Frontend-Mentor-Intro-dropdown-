using System.Net;
using System.Net.Http.Json;
using Microsoft.AspNetCore.Hosting;
using Microsoft.AspNetCore.Http;
using Microsoft.AspNetCore.Mvc.Testing;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.DependencyInjection;
using Snap.Api.Models;
using Snap.Data;

namespace Snap.Api.Tests;

[Collection("api")]
public class AuthTests(SnapApi api)
{
    private const string Password = "correct horse";

    [Fact]
    public async Task Register_logs_the_user_in()
    {
        var client = api.CreateClient();
        var email = SnapApi.NewEmail();

        await client.PostAsJsonAsync("/api/auth/register", new RegisterRequest(email, Password));

        var me = await client.GetFromJsonAsync<UserResponse>("/api/auth/me");
        Assert.Equal(email, me!.Email);
    }

    [Fact]
    public async Task Register_rejects_an_email_that_is_already_used()
    {
        var request = new RegisterRequest(SnapApi.NewEmail(), Password);
        await api.CreateClient().PostAsJsonAsync("/api/auth/register", request);

        var response = await api.CreateClient().PostAsJsonAsync("/api/auth/register", request);

        Assert.Equal(HttpStatusCode.BadRequest, response.StatusCode);
    }

    [Theory]
    [InlineData("not-an-email", Password)]
    [InlineData("", Password)]
    [InlineData("sara@example.com", "short")]
    public async Task Register_rejects_invalid_input(string email, string password)
    {
        var response = await api.CreateClient().PostAsJsonAsync(
            "/api/auth/register",
            new RegisterRequest(email, password));

        Assert.Equal(HttpStatusCode.BadRequest, response.StatusCode);
    }

    [Theory]
    [InlineData(Password, HttpStatusCode.NoContent)]
    [InlineData("wrong password", HttpStatusCode.Unauthorized)]
    public async Task Login_accepts_only_the_right_password(string password, HttpStatusCode expected)
    {
        var email = SnapApi.NewEmail();
        await api.CreateClient().PostAsJsonAsync("/api/auth/register", new RegisterRequest(email, Password));

        var response = await api.CreateClient().PostAsJsonAsync(
            "/api/auth/login",
            new LoginRequest(email, password));

        Assert.Equal(expected, response.StatusCode);
    }

    [Fact]
    public async Task Login_is_locked_after_five_wrong_passwords()
    {
        var email = SnapApi.NewEmail();
        await api.CreateClient().PostAsJsonAsync("/api/auth/register", new RegisterRequest(email, Password));
        var client = api.CreateClient();
        for (var attempt = 1; attempt <= 5; attempt++)
        {
            await client.PostAsJsonAsync("/api/auth/login", new LoginRequest(email, "wrong password"));
        }

        // حتى كلمة المرور الصحيحة تُرفض أثناء القفل
        var response = await client.PostAsJsonAsync("/api/auth/login", new LoginRequest(email, Password));

        Assert.Equal(HttpStatusCode.Unauthorized, response.StatusCode);
    }

    [Fact]
    public async Task Logout_ends_the_session()
    {
        var client = await api.LoggedInClient();

        await client.PostAsync("/api/auth/logout", null);

        var response = await client.GetAsync("/api/auth/me");
        Assert.Equal(HttpStatusCode.Unauthorized, response.StatusCode);
    }

    // لو حُفظت على قرص الخادم لخرج الجميع كلما أُعيد تشغيله في مكان آخر
    [Fact]
    public async Task Cookie_keys_are_stored_in_the_database()
    {
        await api.LoggedInClient();

        using var scope = api.Services.CreateScope();
        var db = scope.ServiceProvider.GetRequiredService<AppDbContext>();
        Assert.True(await db.DataProtectionKeys.AnyAsync());
    }

    [Theory]
    [InlineData(null, HttpStatusCode.BadRequest)]
    [InlineData("wrong", HttpStatusCode.BadRequest)]
    [InlineData("LET-ME-IN", HttpStatusCode.BadRequest)]
    [InlineData("let-me-in", HttpStatusCode.OK)]
    [InlineData(" let-me-in ", HttpStatusCode.OK)] // مسافة زائدة من النسخ واللصق
    public async Task Register_needs_the_signup_code_when_one_is_set(string? code, HttpStatusCode expected)
    {
        using var closed = WithSignupCode("let-me-in");

        var response = await closed.CreateClient().PostAsJsonAsync(
            "/api/auth/register",
            new RegisterRequest(SnapApi.NewEmail(), Password, code));

        Assert.Equal(expected, response.StatusCode);
    }

    [Fact]
    public async Task A_wrong_signup_code_does_not_reveal_who_has_an_account()
    {
        var email = SnapApi.NewEmail();
        await api.CreateClient().PostAsJsonAsync("/api/auth/register", new RegisterRequest(email, Password));
        using var closed = WithSignupCode("let-me-in");

        var response = await closed.CreateClient().PostAsJsonAsync(
            "/api/auth/register",
            new RegisterRequest(email, Password, "wrong"));

        var problem = await response.Content.ReadFromJsonAsync<HttpValidationProblemDetails>();
        Assert.Equal("SignupCode", Assert.Single(problem!.Errors).Key);
    }

    [Theory]
    [InlineData("", false)]
    [InlineData("let-me-in", true)]
    public async Task Signup_info_says_whether_a_code_is_needed(string code, bool expected)
    {
        using var server = WithSignupCode(code);

        var info = await server.CreateClient().GetFromJsonAsync<SignupInfo>("/api/auth/signup");

        Assert.Equal(expected, info!.CodeRequired);
    }

    // نسخة من الـ API بإعداد مختلف، على قاعدة الاختبارات نفسها
    private WebApplicationFactory<Program> WithSignupCode(string code) =>
        api.WithWebHostBuilder(builder => builder.UseSetting("SignupCode", code));
}
