using Microsoft.AspNetCore.Identity.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore;
using Snap.Api.Models;

namespace Snap.Api.Data;

// حلقة الوصل بين الكود وقاعدة البيانات.
// IdentityDbContext يضيف جداول المستخدمين إلى جداولنا.
public class AppDbContext(DbContextOptions<AppDbContext> options) : IdentityDbContext<AppUser>(options)
{
    // كل DbSet يمثل جدولًا
    public DbSet<Project> Projects => Set<Project>();
    public DbSet<TaskItem> Tasks => Set<TaskItem>();

    protected override void OnModelCreating(ModelBuilder modelBuilder)
    {
        // يجهّز جداول المستخدمين، ويجب أن يبقى أول سطر
        base.OnModelCreating(modelBuilder);

        modelBuilder.Entity<TaskItem>()
            .Property(t => t.Title)
            .HasMaxLength(TaskItem.MaxTitleLength);

        // نحفظ اسم الحالة بدل رقمها، ليسهل فهم الجدول في SSMS
        modelBuilder.Entity<TaskItem>()
            .Property(t => t.Status)
            .HasConversion<string>()
            .HasMaxLength(20);

        modelBuilder.Entity<Project>()
            .Property(p => p.Name)
            .HasMaxLength(Project.MaxNameLength);
    }
}
