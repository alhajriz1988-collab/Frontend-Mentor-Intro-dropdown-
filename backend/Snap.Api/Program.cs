using Microsoft.AspNetCore.Identity;
using Microsoft.EntityFrameworkCore;
using Snap.Api.Data;
using Snap.Api.Endpoints;
using Snap.Api.Models;

var builder = WebApplication.CreateBuilder(args);

// نص الاتصال محفوظ في appsettings.Development.json
var connectionString = builder.Configuration.GetConnectionString("Default")
    ?? throw new InvalidOperationException("Connection string 'Default' is missing.");

builder.Services.AddDbContext<AppDbContext>(options => options.UseSqlServer(connectionString));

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

// يفحص المدخلات تلقائيًا ويرجع 400 مع سبب الرفض
builder.Services.AddValidation();

// يجعل كل ردود الخطأ JSON بشكل موحد اسمه Problem Details
builder.Services.AddProblemDetails();

var app = builder.Build();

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

app.MapAuthEndpoints();

// كل عمليات المهام تتطلب تسجيل الدخول
var tasks = app.MapGroup("/api/tasks").RequireAuthorization();

// عرض كل المهام
tasks.MapGet("", async (AppDbContext db) =>
    await db.Tasks.OrderBy(t => t.Id).ToListAsync());

// عرض مهمة واحدة
tasks.MapGet("/{id:int}", async (int id, AppDbContext db) =>
{
    var task = await db.Tasks.FindAsync(id);

    return task is null ? Results.NotFound() : Results.Ok(task);
});

// إضافة مهمة: قاعدة البيانات هي من يحدد الرقم عند الحفظ
tasks.MapPost("", async (CreateTaskRequest request, AppDbContext db) =>
{
    var task = new TaskItem { Title = request.Title.Trim() };
    db.Tasks.Add(task);
    await db.SaveChangesAsync();

    return Results.Created($"/api/tasks/{task.Id}", task);
});

// تعديل مهمة
tasks.MapPut("/{id:int}", async (int id, UpdateTaskRequest request, AppDbContext db) =>
{
    var task = await db.Tasks.FindAsync(id);
    if (task is null)
    {
        return Results.NotFound();
    }

    task.Title = request.Title.Trim();
    task.IsDone = request.IsDone;
    await db.SaveChangesAsync();

    return Results.NoContent();
});

// حذف مهمة
tasks.MapDelete("/{id:int}", async (int id, AppDbContext db) =>
{
    var task = await db.Tasks.FindAsync(id);
    if (task is null)
    {
        return Results.NotFound();
    }

    db.Tasks.Remove(task);
    await db.SaveChangesAsync();

    return Results.NoContent();
});

app.Run();
