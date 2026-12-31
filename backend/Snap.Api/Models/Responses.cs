using Snap.Domain;

namespace Snap.Api.Models;

// أشكال الردود. نرسل ما تحتاجه الواجهة فقط، لا صفوف الجداول كما هي.

// Role هو دور المستخدم الحالي في المشروع
public record ProjectResponse(int Id, string Name, int TaskCount, int DoneCount, ProjectRole Role);

public record TaskResponse(int Id, string Title, TaskItemStatus Status, DateOnly? DueDate, int CommentCount);

// كل ما تعرضه صفحة المهمة، في رد واحد
public record TaskDetailsResponse(
    int Id,
    string Title,
    TaskItemStatus Status,
    DateOnly? DueDate,
    int ProjectId,
    string ProjectName,
    bool CanEdit,
    List<CommentResponse> Comments,
    List<ActivityResponse> Activity);

// CanDelete يحسبها الـ API، فلا نكرر القاعدة في الواجهة
public record CommentResponse(int Id, string Author, string Body, DateTimeOffset CreatedAt, bool CanDelete);

public record ActivityResponse(
    int Id,
    string Actor,
    ActivityType Type,
    string? OldValue,
    string? NewValue,
    DateTimeOffset CreatedAt);

public record MemberResponse(string UserId, string Email, ProjectRole Role, bool IsYou);

public record InvitationResponse(int Id, ProjectRole Role, DateTimeOffset ExpiresAt);

// الرمز يظهر مرة واحدة فقط، عند إنشاء الدعوة
public record NewInvitationResponse(int Id, ProjectRole Role, DateTimeOffset ExpiresAt, string Token);

public record InvitationPreview(string ProjectName, ProjectRole Role);

public record JoinedResponse(int ProjectId);

public record CompletedWeekResponse(DateOnly WeekStart, int Count);
