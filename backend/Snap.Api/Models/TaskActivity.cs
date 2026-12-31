using System.Text.Json.Serialization;

namespace Snap.Api.Models;

// يظهر في JSON كنص مثل "Moved" بدل رقم
[JsonConverter(typeof(JsonStringEnumConverter<ActivityType>))]
public enum ActivityType
{
    Created,
    Renamed,
    Moved,
    DueDateChanged,
}

// سطر في سجل المهمة: من فعل ماذا ومتى. نضيف سطورًا فقط، ولا نعدّلها أبدًا.
public class TaskActivity
{
    public int Id { get; set; }
    public ActivityType Type { get; set; }

    // القيمة قبل التغيير وبعده: العنوان، أو العمود، أو الموعد.
    // فارغتان عند الإنشاء، وإحداهما فارغة عند إضافة موعد أو إزالته.
    public string? OldValue { get; set; }
    public string? NewValue { get; set; }

    public DateTimeOffset CreatedAt { get; set; }

    public int TaskId { get; set; }
    public TaskItem Task { get; set; } = null!;

    public string ActorId { get; set; } = "";
    public AppUser Actor { get; set; } = null!;
}
