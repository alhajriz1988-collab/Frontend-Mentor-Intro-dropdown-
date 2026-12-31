using System.ComponentModel.DataAnnotations;
using Snap.Domain;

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
    // العنوان الذي كان المستخدم يراه قبل التعديل، لنكتشف إن غيّره شخص آخر
    [Required(ErrorMessage = "The original title is missing.")]
    [MaxLength(TaskItem.MaxTitleLength, ErrorMessage = "The original title is too long.")]
    string OriginalTitle);

// انقل المهمة إلى هذا العمود، في هذا المكان منه (0 يعني الأعلى)
public record MoveTaskRequest(
    [EnumDataType(typeof(TaskItemStatus), ErrorMessage = "Unknown status.")]
    TaskItemStatus Status,
    [Range(0, int.MaxValue, ErrorMessage = "Index cannot be negative.")]
    int Index);

// null تعني: أزل الموعد
public record SetDueDateRequest(
    [Range(typeof(DateOnly), "2000-01-01", "2100-12-31", ErrorMessage = "Choose a date between 2000 and 2100.")]
    DateOnly? DueDate);
