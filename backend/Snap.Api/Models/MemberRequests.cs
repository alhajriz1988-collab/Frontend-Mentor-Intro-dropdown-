using System.ComponentModel.DataAnnotations;
using Snap.Domain;

namespace Snap.Api.Models;

// لا يمكن منح دور Owner: لكل مشروع مالك واحد هو من أنشأه
public record InviteRequest(
    [AllowedValues(ProjectRole.Viewer, ProjectRole.Member, ErrorMessage = "Choose Viewer or Member.")]
    ProjectRole Role);

public record ChangeRoleRequest(
    [AllowedValues(ProjectRole.Viewer, ProjectRole.Member, ErrorMessage = "Choose Viewer or Member.")]
    ProjectRole Role);
