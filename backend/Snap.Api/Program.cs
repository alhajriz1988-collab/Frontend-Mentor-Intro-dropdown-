using Microsoft.EntityFrameworkCore;
using Snap.Api.Data;
using Snap.Api.Models;

var builder = WebApplication.CreateBuilder(args);

// نص الاتصال محفوظ في appsettings.Development.json
var connectionString = builder.Configuration.GetConnectionString("Default")
    ?? throw new InvalidOperationException("Connection string 'Default' is missing.");

builder.Services.AddDbContext<AppDbContext>(options => options.UseSqlServer(connectionString));

var app = builder.Build();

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
    var task = new TaskItem { Title = request.Title };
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

    task.Title = request.Title;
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

record CreateTaskRequest(string Title);
record UpdateTaskRequest(string Title, bool IsDone);
