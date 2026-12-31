namespace Snap.Api.Models;

// أشكال الردود. نرسل ما تحتاجه الواجهة فقط، لا صفوف الجداول كما هي.

// Role هو دور المستخدم الحالي في المشروع
public record ProjectResponse(int Id, string Name, int TaskCount, int DoneCount, ProjectRole Role);

public record TaskResponse(int Id, string Title, TaskItemStatus Status);

public record MemberResponse(string UserId, string Email, ProjectRole Role, bool IsYou);

public record InvitationResponse(int Id, ProjectRole Role, DateTimeOffset ExpiresAt);

// الرمز يظهر مرة واحدة فقط، عند إنشاء الدعوة
public record NewInvitationResponse(int Id, ProjectRole Role, DateTimeOffset ExpiresAt, string Token);

public record InvitationPreview(string ProjectName, ProjectRole Role);

public record JoinedResponse(int ProjectId);
