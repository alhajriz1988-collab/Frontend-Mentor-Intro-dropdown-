using System.ComponentModel.DataAnnotations;

namespace Snap.Api.Models;

public record CreateCommentRequest(
    [Required(ErrorMessage = "Write a comment.")]
    [MaxLength(Comment.MaxBodyLength, ErrorMessage = "Comment must be {1} characters or fewer.")]
    string Body);
