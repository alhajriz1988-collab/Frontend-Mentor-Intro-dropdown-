namespace Snap.Api.Models;

public class Comment
{
    public const int MaxBodyLength = 2000;

    public int Id { get; set; }
    public string Body { get; set; } = "";
    public DateTimeOffset CreatedAt { get; set; }

    public int TaskId { get; set; }
    public TaskItem Task { get; set; } = null!;

    public string AuthorId { get; set; } = "";
    public AppUser Author { get; set; } = null!;
}
