using Microsoft.AspNetCore.Identity;

namespace Snap.Api.Models;

// IdentityUser يحوي البريد وبصمة كلمة المرور وعدد المحاولات الفاشلة وغيرها.
// نضيف هنا لاحقًا أي معلومات خاصة بنا، مثل الاسم.
public class AppUser : IdentityUser;
