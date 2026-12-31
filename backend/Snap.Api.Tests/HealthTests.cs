using System.Net;

namespace Snap.Api.Tests;

[Collection("api")]
public class HealthTests(SnapApi api)
{
    [Fact]
    public async Task Health_works_without_login()
    {
        var response = await api.CreateClient().GetAsync("/api/health");

        Assert.Equal(HttpStatusCode.OK, response.StatusCode);
    }
}
