using Microsoft.EntityFrameworkCore;
using Snap.Api.Data;
using Snap.Api.Models;

var builder = WebApplication.CreateBuilder(args);

// نص الاتصال محفوظ في appsettings.Development.json
var connectionString = builder.Configuration.GetConnectionString("Default")
    ?? throw new InvalidOperationException("Connection string 'Default' is missing.");

builder.Services.AddDbContext<AppDbContext>(options => options.UseSqlServer(connectionString));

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

// عرض كل المهام
app.MapGet("/api/tasks", async (AppDbContext db) =>
    await db.Tasks.OrderBy(t => t.Id).ToListAsync());

// عرض مهمة واحدة
app.MapGet("/api/tasks/{id:int}", async (int id, AppDbContext db) =>
{
    var task = await db.Tasks.FindAsync(id);

    return task is null ? Results.NotFound() : Results.Ok(task);
});

// إضافة مهمة: قاعدة البيانات هي من يحدد الرقم عند الحفظ
app.MapPost("/api/tasks", async (CreateTaskRequest request, AppDbContext db) =>
{
    var task = new TaskItem { Title = request.Title.Trim() };
    db.Tasks.Add(task);
    await db.SaveChangesAsync();

    return Results.Created($"/api/tasks/{task.Id}", task);
});

// تعديل مهمة
app.MapPut("/api/tasks/{id:int}", async (int id, UpdateTaskRequest request, AppDbContext db) =>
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
app.MapDelete("/api/tasks/{id:int}", async (int id, AppDbContext db) =>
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
