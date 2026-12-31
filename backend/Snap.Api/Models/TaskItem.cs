namespace Snap.Api.Models;

// كل كائن من هذا الصنف يقابل صفًا في جدول Tasks، وكل خاصية تقابل عمودًا.
public class TaskItem
{
    // حد واحد يستخدمه الجدول والتحقق معًا
    public const int MaxTitleLength = 200;

    // EF Core يعدّ الخاصية Id مفتاحًا أساسيًا، و SQL Server يولّد رقمها.
    public int Id { get; set; }
    public string Title { get; set; } = "";
    public bool IsDone { get; set; }
}
