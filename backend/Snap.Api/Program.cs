using Microsoft.AspNetCore.DataProtection;
using Microsoft.AspNetCore.Identity;
using Microsoft.EntityFrameworkCore;
using Snap.Api.Endpoints;
using Snap.Api.Live;
using Snap.Api.Models;
using Snap.Data;
using Snap.Domain;

var builder = WebApplication.CreateBuilder(args);

// نص الاتصال محفوظ في appsettings.Development.json
var connectionString = builder.Configuration.GetConnectionString("Default")
    ?? throw new InvalidOperationException("Connection string 'Default' is missing.");

builder.Services.AddDbContext<AppDbContext>(options => options
    .UseSqlServer(connectionString)
    .AddInterceptors(new WakeUpRetry()));

// نظام الحسابات: المستخدمون وكلمات المرور وتسجيل الدخول
builder.Services
    .AddIdentity<AppUser, IdentityRole>(options =>
    {
        options.User.RequireUniqueEmail = true;
        // اسم المستخدم عندنا هو البريد، و EmailAddress يفحصه، فلا نقيّد حروفه هنا
        options.User.AllowedUserNameCharacters = "";

        // الطول أهم من إجبار المستخدم على رموز وأرقام
        options.Password.RequiredLength = RegisterRequest.MinPasswordLength;
        options.Password.RequireDigit = false;
        options.Password.RequireLowercase = false;
        options.Password.RequireUppercase = false;
        options.Password.RequireNonAlphanumeric = false;

        // بعد 5 محاولات فاشلة يُقفل الحساب 5 دقائق
        options.Lockout.MaxFailedAccessAttempts = 5;
        options.Lockout.DefaultLockoutTimeSpan = TimeSpan.FromMinutes(5);
    })
    .AddEntityFrameworkStores<AppDbContext>();

// مفاتيح تشفير الـ cookie. نحفظها في القاعدة، وإلا قد تضيع كلما توقف الـ API فيخرج الجميع.
builder.Services.AddDataProtection()
    .SetApplicationName("Snap")
    .PersistKeysToDbContext<AppDbContext>();

builder.Services.ConfigureApplicationCookie(options =>
{
    options.Cookie.Name = "snap.auth";
    options.Cookie.HttpOnly = true; // لا يستطيع JavaScript قراءته
    options.Cookie.SameSite = SameSiteMode.Lax; // لا يُرسل مع طلبات POST من مواقع أخرى
    options.Cookie.SecurePolicy = builder.Environment.IsDevelopment()
        ? CookieSecurePolicy.SameAsRequest
        : CookieSecurePolicy.Always; // في النشر الفعلي عبر HTTPS فقط
    options.ExpireTimeSpan = TimeSpan.FromDays(14);

    // السلوك الأصلي تحويل المتصفح إلى صفحة دخول، والـ API يحتاج رقم الحالة فقط
    options.Events.OnRedirectToLogin = context =>
    {
        context.Response.StatusCode = StatusCodes.Status401Unauthorized;
        return Task.CompletedTask;
    };
    options.Events.OnRedirectToAccessDenied = context =>
    {
        context.Response.StatusCode = StatusCodes.Status403Forbidden;
        return Task.CompletedTask;
    };
});
builder.Services.AddAuthorization();

// التحديث المباشر
builder.Services.AddSignalR();
builder.Services.AddSingleton<ProjectNotifier>();

// يفحص المدخلات تلقائيًا ويرجع 400 مع سبب الرفض
builder.Services.AddValidation();

// يجعل كل ردود الخطأ JSON بشكل موحد اسمه Problem Details
builder.Services.AddProblemDetails();

builder.Services.AddHealthChecks();

var app = builder.Build();

// dotnet Snap.Api.dll --migrate: يطبّق ملفات الـ migration ثم يتوقف.
// يستخدمه Docker قبل تشغيل الـ API، لأن أداة dotnet ef غير موجودة في النشر.
if (args.Contains("--migrate"))
{
    using var scope = app.Services.CreateScope();
    await scope.ServiceProvider.GetRequiredService<AppDbContext>().Database.MigrateAsync();

    return;
}

// يلتقط أي خطأ غير متوقع ويرجع 500 دون كشف تفاصيله للمستخدم
// JSON المكسور خطأ من المرسل، فيبقى رده 400
app.UseExceptionHandler(new ExceptionHandlerOptions
{
    StatusCodeSelector = exception => exception is BadHttpRequestException badRequest
        ? badRequest.StatusCode
        : StatusCodes.Status500InternalServerError,
});
// يضيف محتوى JSON لردود الخطأ الفارغة مثل 404
app.UseStatusCodePages();

app.UseAuthentication(); // من أنت؟ يقرأ الـ cookie
app.UseAuthorization(); // هل يُسمح لك؟

// هل الـ API يعمل؟ لا يلمس القاعدة عمدًا، حتى لا يوقظها كل فحص ويستهلك الحد المجاني
app.MapHealthChecks("/api/health");

app.MapAuthEndpoints();
app.MapProjectEndpoints();
app.MapTaskEndpoints();
app.MapCommentEndpoints();
app.MapReportEndpoints();
app.MapMemberEndpoints();
app.MapInvitationEndpoints();
app.MapHub<ProjectHub>("/api/hub");

app.Run();
