namespace Application.Features.Admin.DTOs;

public record UpdateUserByAdminDto(
    string FullName,
    string? Phone,
    bool IsActive
);
