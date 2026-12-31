using System.Security.Claims;
using System.Security.Cryptography;
using System.Text;
using Microsoft.AspNetCore.Identity;
using Snap.Api.Models;
using Snap.Domain;

namespace Snap.Api.Endpoints;

public static class AuthEndpoints
{
    // إن كان فارغًا فالتسجيل مفتوح للجميع، وهذا مناسب لجهازك فقط
    private const string SignupCodeKey = "SignupCode";

    public static void MapAuthEndpoints(this WebApplication app)
    {
        var auth = app.MapGroup("/api/auth");

        auth.MapGet("/signup", (IConfiguration config) =>
            new SignupInfo(!string.IsNullOrEmpty(config[SignupCodeKey])));

        // إنشاء حساب ثم تسجيل الدخول مباشرة
        auth.MapPost("/register", async (
            RegisterRequest request,
            IConfiguration config,
            UserManager<AppUser> users,
            SignInManager<AppUser> signIn) =>
        {
            // قبل أي شيء آخر، فلا يصل الغريب إلى القاعدة ولا يعرف من له حساب
            if (!IsSignupAllowed(config[SignupCodeKey], request.SignupCode))
            {
                return Results.ValidationProblem(new Dictionary<string, string[]>
                {
                    [nameof(RegisterRequest.SignupCode)] =
                        ["Enter the sign-up code you were given."],
                });
            }

            var email = request.Email.Trim();
            var user = new AppUser { UserName = email, Email = email };

            // CreateAsync يحفظ بصمة (hash) كلمة المرور، ولا يحفظ الكلمة نفسها
            var result = await users.CreateAsync(user, request.Password);
            if (!result.Succeeded)
            {
                return Results.ValidationProblem(ToFieldErrors(result));
            }

            await signIn.SignInAsync(user, isPersistent: true);

            return Results.Ok(new UserResponse(email));
        });

        auth.MapPost("/login", async (LoginRequest request, SignInManager<AppUser> signIn) =>
        {
            // عند النجاح يضيف cookie الدخول إلى الرد
            var result = await signIn.PasswordSignInAsync(
                request.Email.Trim(),
                request.Password,
                isPersistent: true,
                lockoutOnFailure: true);

            // رسالة واحدة لكل أسباب الفشل، حتى لا نساعد من يخمّن الحسابات
            return result.Succeeded
                ? Results.NoContent()
                : Results.Problem(
                    statusCode: StatusCodes.Status401Unauthorized,
                    detail: "Incorrect email or password. After several failed attempts, wait 5 minutes and try again.");
        });

        auth.MapPost("/logout", async (SignInManager<AppUser> signIn) =>
        {
            await signIn.SignOutAsync();

            return Results.NoContent();
        });

        // من المستخدم الحالي؟ يرجع 401 إن لم يسجل الدخول
        auth.MapGet("/me", (ClaimsPrincipal user) =>
            new UserResponse(user.FindFirstValue(ClaimTypes.Email)!))
            .RequireAuthorization();
    }

    // FixedTimeEquals تأخذ الوقت نفسه دائمًا، فلا يكشف زمن الرد كم حرفًا صحيحًا
    private static bool IsSignupAllowed(string? expected, string? given) =>
        string.IsNullOrEmpty(expected)
        || CryptographicOperations.FixedTimeEquals(
            Encoding.UTF8.GetBytes(expected),
            Encoding.UTF8.GetBytes(given?.Trim() ?? ""));

    // يحوّل أخطاء Identity إلى نفس شكل أخطاء التحقق: اسم الحقل ثم الرسائل
    private static Dictionary<string, string[]> ToFieldErrors(IdentityResult result) =>
        result.Errors
            // البريد هو اسم المستخدم أيضًا، فيظهر خطأ التكرار مرتين. نكتفي بواحد.
            .Where(error => error.Code != nameof(IdentityErrorDescriber.DuplicateUserName))
            .GroupBy(error => error.Code.StartsWith("Password") ? "Password" : "Email")
            .ToDictionary(
                group => group.Key,
                group => group.Select(error =>
                    error.Code == nameof(IdentityErrorDescriber.DuplicateEmail)
                        ? "An account with this email already exists."
                        : error.Description).ToArray());
}
