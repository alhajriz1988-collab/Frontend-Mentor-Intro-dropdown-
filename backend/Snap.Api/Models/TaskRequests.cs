using System.ComponentModel.DataAnnotations;

namespace Snap.Api.Models;

// القواعد مكتوبة فوق كل خاصية، و AddValidation في Program.cs يطبقها قبل تنفيذ العملية.
// Required ترفض العنوان الغائب والفارغ والمكوّن من مسافات فقط.
public record CreateTaskRequest(
    [Required(ErrorMessage = "Enter a title.")]
    [MaxLength(TaskItem.MaxTitleLength, ErrorMessage = "Title must be {1} characters or fewer.")]
    string Title);

public record UpdateTaskRequest(
    [Required(ErrorMessage = "Enter a title.")]
    [MaxLength(TaskItem.MaxTitleLength, ErrorMessage = "Title must be {1} characters or fewer.")]
    string Title,
    bool IsDone);
