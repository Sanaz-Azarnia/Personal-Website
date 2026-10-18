namespace Application.Features.Admin.DTOs;

public record CreateUserByAdminDto(
    string Email,
    string Password,
    string FullName,
    string? Phone = null,
    bool IsAdmin = false
);
