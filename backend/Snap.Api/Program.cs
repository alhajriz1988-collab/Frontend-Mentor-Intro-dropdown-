var builder = WebApplication.CreateBuilder(args);
var app = builder.Build();

// المهام محفوظة في الذاكرة مؤقتًا، وتختفي عند إيقاف البرنامج.
// ننقلها إلى SQL Server في الخطوة 3.
var tasks = new List<TaskItem>();
var nextId = 1;

// عرض كل المهام
app.MapGet("/api/tasks", () => tasks);

// عرض مهمة واحدة
app.MapGet("/api/tasks/{id:int}", (int id) =>
{
    var task = tasks.FirstOrDefault(t => t.Id == id);

    return task is null ? Results.NotFound() : Results.Ok(task);
});

// إضافة مهمة: الخادم هو من يحدد الرقم
app.MapPost("/api/tasks", (CreateTaskRequest request) =>
{
    var task = new TaskItem
    {
        Id = nextId++,
        Title = request.Title,
    };
    tasks.Add(task);

    return Results.Created($"/api/tasks/{task.Id}", task);
});

// تعديل مهمة
app.MapPut("/api/tasks/{id:int}", (int id, UpdateTaskRequest request) =>
{
    var task = tasks.FirstOrDefault(t => t.Id == id);
    if (task is null)
    {
        return Results.NotFound();
    }

    task.Title = request.Title;
    task.IsDone = request.IsDone;

    return Results.NoContent();
});

// حذف مهمة
app.MapDelete("/api/tasks/{id:int}", (int id) =>
{
    var task = tasks.FirstOrDefault(t => t.Id == id);
    if (task is null)
    {
        return Results.NotFound();
    }

    tasks.Remove(task);

    return Results.NoContent();
});

app.Run();

class TaskItem
{
    public int Id { get; set; }
    public string Title { get; set; } = "";
    public bool IsDone { get; set; }
}

record CreateTaskRequest(string Title);
record UpdateTaskRequest(string Title, bool IsDone);
