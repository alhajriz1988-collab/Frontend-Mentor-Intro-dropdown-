namespace Snap.Api.Models;

public class Invitation
{
    public static readonly TimeSpan Lifetime = TimeSpan.FromDays(7);

    public int Id { get; set; }

    public int ProjectId { get; set; }
    public Project Project { get; set; } = null!;

    // بصمة الرمز لا الرمز نفسه، مثل كلمة المرور: من يقرأ الجدول لا يستطيع استخدام الدعوات
    public string TokenHash { get; set; } = "";

    public ProjectRole Role { get; set; }
    public DateTimeOffset ExpiresAt { get; set; }
}
