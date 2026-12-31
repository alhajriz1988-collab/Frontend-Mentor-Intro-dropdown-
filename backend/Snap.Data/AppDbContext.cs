using Microsoft.AspNetCore.DataProtection.EntityFrameworkCore;
using Microsoft.AspNetCore.Identity.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore;
using Snap.Domain;

namespace Snap.Data;

// حلقة الوصل بين الكود وقاعدة البيانات.
// IdentityDbContext يضيف جداول المستخدمين إلى جداولنا.
public class AppDbContext(DbContextOptions<AppDbContext> options)
    : IdentityDbContext<AppUser>(options), IDataProtectionKeyContext
{
    // كل DbSet يمثل جدولًا
    public DbSet<Project> Projects => Set<Project>();
    public DbSet<ProjectMember> ProjectMembers => Set<ProjectMember>();
    public DbSet<Invitation> Invitations => Set<Invitation>();
    public DbSet<TaskItem> Tasks => Set<TaskItem>();
    public DbSet<Comment> Comments => Set<Comment>();
    public DbSet<TaskActivity> TaskActivities => Set<TaskActivity>();

    // مفاتيح تشفير الـ cookie، ويديرها ASP.NET Core وحده
    public DbSet<DataProtectionKey> DataProtectionKeys => Set<DataProtectionKey>();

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

        modelBuilder.Entity<ProjectMember>(member =>
        {
            // المفتاح عمودان معًا: لا يتكرر المستخدم في المشروع نفسه.
            // IsClustered(false) لأن المفتاح أطول من حد SQL Server للنوع الافتراضي.
            member.HasKey(m => new { m.ProjectId, m.UserId }).IsClustered(false);
            member.Property(m => m.Role).HasConversion<string>().HasMaxLength(20);
        });

        modelBuilder.Entity<Invitation>(invitation =>
        {
            invitation.Property(i => i.TokenHash).HasMaxLength(64);
            invitation.HasIndex(i => i.TokenHash).IsUnique();
            invitation.Property(i => i.Role).HasConversion<string>().HasMaxLength(20);
        });

        // حذف المهمة يحذف تعليقاتها وسجلها. أما المستخدم فلا يُحذف (Restrict)
        // ما دام له تعليق أو نشاط، حتى لا يختفي تاريخ الفريق معه.
        modelBuilder.Entity<Comment>(comment =>
        {
            comment.Property(c => c.Body).HasMaxLength(Comment.MaxBodyLength);
            comment.HasOne(c => c.Author).WithMany().OnDelete(DeleteBehavior.Restrict);
        });

        modelBuilder.Entity<TaskActivity>(activity =>
        {
            activity.Property(a => a.Type).HasConversion<string>().HasMaxLength(20);
            activity.Property(a => a.OldValue).HasMaxLength(TaskItem.MaxTitleLength);
            activity.Property(a => a.NewValue).HasMaxLength(TaskItem.MaxTitleLength);
            activity.HasOne(a => a.Actor).WithMany().OnDelete(DeleteBehavior.Restrict);
        });
    }
}
