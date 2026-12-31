using System.Security.Claims;

namespace Snap.Api.Endpoints;

public static class CurrentUser
{
    // رقم المستخدم من الـ cookie المشفّر، وليس من الطلب، فلا يمكن انتحاله
    public static string GetId(this ClaimsPrincipal user) =>
        user.FindFirstValue(ClaimTypes.NameIdentifier)!;
}
