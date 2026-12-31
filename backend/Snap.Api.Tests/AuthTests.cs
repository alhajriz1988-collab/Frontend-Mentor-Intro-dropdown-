using System.Net;
using System.Net.Http.Json;
using Snap.Api.Models;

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
}
