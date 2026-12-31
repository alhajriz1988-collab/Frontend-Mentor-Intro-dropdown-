namespace Snap.Api.Models;

// أشكال الردود. نرسل ما تحتاجه الواجهة فقط، لا صفوف الجداول كما هي.
public record ProjectResponse(int Id, string Name, int TaskCount, int DoneCount);

public record TaskResponse(int Id, string Title, TaskItemStatus Status);
