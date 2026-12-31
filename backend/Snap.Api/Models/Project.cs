namespace Snap.Api.Models;

public class Project
{
    public const int MaxNameLength = 100;

    public int Id { get; set; }
    public string Name { get; set; } = "";

    // صاحب المشروع. OwnerId هو العمود، و Owner يوصلنا إلى بيانات المستخدم.
    public string OwnerId { get; set; } = "";
    public AppUser Owner { get; set; } = null!;

    // المشروع الواحد يحوي عدة مهام
    public List<TaskItem> Tasks { get; set; } = [];
}
