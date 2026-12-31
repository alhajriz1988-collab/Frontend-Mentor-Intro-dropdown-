using Microsoft.EntityFrameworkCore;
using Snap.Api.Models;

namespace Snap.Api.Data;

// حلقة الوصل بين الكود وقاعدة البيانات.
public class AppDbContext(DbContextOptions<AppDbContext> options) : DbContext(options)
{
    // يمثل جدول Tasks
    public DbSet<TaskItem> Tasks => Set<TaskItem>();

    protected override void OnModelCreating(ModelBuilder modelBuilder)
    {
        modelBuilder.Entity<TaskItem>()
            .Property(t => t.Title)
            .HasMaxLength(TaskItem.MaxTitleLength);
    }
}
