namespace Snap.Api.Models;

// يربط مستخدمًا بمشروع مع دوره فيه.
// المستخدم في عدة مشاريع، والمشروع فيه عدة مستخدمين (Many-to-Many).
public class ProjectMember
{
    public int ProjectId { get; set; }
    public Project Project { get; set; } = null!;

    public string UserId { get; set; } = "";
    public AppUser User { get; set; } = null!;

    public ProjectRole Role { get; set; }
}
