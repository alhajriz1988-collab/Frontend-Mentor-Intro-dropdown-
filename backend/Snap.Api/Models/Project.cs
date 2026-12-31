namespace Snap.Api.Models;

public class Project
{
    public const int MaxNameLength = 100;

    public int Id { get; set; }
    public string Name { get; set; } = "";

    // أعضاء المشروع، ومنهم مالكه (ProjectRole.Owner)
    public List<ProjectMember> Members { get; set; } = [];

    // المشروع الواحد يحوي عدة مهام
    public List<TaskItem> Tasks { get; set; } = [];
}
