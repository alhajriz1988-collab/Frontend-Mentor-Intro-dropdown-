using System.ComponentModel.DataAnnotations;

namespace Snap.Api.Models;

public record CreateProjectRequest(
    [Required(ErrorMessage = "Enter a project name.")]
    [MaxLength(Project.MaxNameLength, ErrorMessage = "Project name must be {1} characters or fewer.")]
    string Name);
