using System.ComponentModel.DataAnnotations;

namespace Snap.Api.Models;

public record RegisterRequest(
    [Required(ErrorMessage = "Enter your email.")]
    [EmailAddress(ErrorMessage = "Enter a valid email.")]
    [MaxLength(256, ErrorMessage = "Email must be {1} characters or fewer.")]
    string Email,
    [Required(ErrorMessage = "Enter a password.")]
    [MinLength(RegisterRequest.MinPasswordLength, ErrorMessage = "Password must be at least {1} characters.")]
    [MaxLength(128, ErrorMessage = "Password must be {1} characters or fewer.")]
    string Password,
    // يلزم فقط إن ضُبط SignupCode في إعدادات الخادم
    [MaxLength(128, ErrorMessage = "Sign-up code must be {1} characters or fewer.")]
    string? SignupCode = null)
{
    public const int MinPasswordLength = 8;
}

// هل تعرض صفحة التسجيل حقل الرمز؟
public record SignupInfo(bool CodeRequired);

public record LoginRequest(
    [Required(ErrorMessage = "Enter your email.")]
    string Email,
    [Required(ErrorMessage = "Enter your password.")]
    [MaxLength(128, ErrorMessage = "Password must be {1} characters or fewer.")]
    string Password);

// ما نرسله للواجهة عن المستخدم. لا نرسل AppUser نفسه لأنه يحوي بصمة كلمة المرور.
public record UserResponse(string Email);
