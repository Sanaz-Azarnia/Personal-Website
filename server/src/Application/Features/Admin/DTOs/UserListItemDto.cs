namespace Application.Features.Admin.DTOs;

public record UserListItemDto(
    Guid Id,
    string Email,
    string FullName,
    DateTime CreatedAt,
    bool IsActive
);
