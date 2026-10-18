namespace Application.Features.Admin.DTOs;

public record UserDetailDto(
    Guid Id,
    string Email,
    string FullName,
    string? Phone,
    DateTime CreatedAt,
    bool IsActive,
    int ContractsCount,
    int CollaborationRequestsCount,
    int MessagesCount
);
