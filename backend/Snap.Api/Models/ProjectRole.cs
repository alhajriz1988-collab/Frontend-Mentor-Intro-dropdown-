using System.Text.Json.Serialization;

namespace Snap.Api.Models;

// مرتبة من الأقل صلاحية إلى الأعلى، لأننا نقارن بينها بـ < في ProjectAccess
[JsonConverter(typeof(JsonStringEnumConverter<ProjectRole>))]
public enum ProjectRole
{
    Viewer, // يشاهد فقط
    Member, // يضيف المهام ويعدلها وينقلها
    Owner, // كل شيء، ومعه إدارة الأعضاء وحذف المشروع
}
