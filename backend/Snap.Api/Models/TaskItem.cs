namespace Snap.Api.Models;

// كل كائن من هذا الصنف يقابل صفًا في جدول Tasks، وكل خاصية تقابل عمودًا.
public class TaskItem
{
    // حد واحد يستخدمه الجدول والتحقق معًا
    public const int MaxTitleLength = 200;

    // EF Core يعدّ الخاصية Id مفتاحًا أساسيًا، و SQL Server يولّد رقمها.
    public int Id { get; set; }
    public string Title { get; set; } = "";
    public TaskItemStatus Status { get; set; }

    // ترتيب المهمة داخل عمودها: الأصغر في الأعلى
    public int Position { get; set; }

    // DateOnly: يوم بلا ساعة ولا توقيت، فهو اليوم نفسه عند الجميع. فارغ إن لم يُحدد موعد.
    public DateOnly? DueDate { get; set; }

    // كل مهمة تتبع مشروعًا واحدًا
    public int ProjectId { get; set; }
    public Project Project { get; set; } = null!;

    public List<Comment> Comments { get; set; } = [];
    public List<TaskActivity> Activity { get; set; } = [];
}
