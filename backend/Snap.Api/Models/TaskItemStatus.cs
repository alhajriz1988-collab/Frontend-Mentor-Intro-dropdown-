using System.Text.Json.Serialization;

namespace Snap.Api.Models;

// أعمدة اللوحة. تنتقل في JSON كنص مثل "InProgress" بدل رقم، فتسهل قراءتها.
[JsonConverter(typeof(JsonStringEnumConverter<TaskItemStatus>))]
public enum TaskItemStatus
{
    Todo,
    InProgress,
    Done,
}
