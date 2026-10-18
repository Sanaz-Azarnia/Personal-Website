namespace Application.Features.CollaborationRequests.DTOs;

public record CollaborationRequestDto(
    Guid Id,
    Guid UserId,
    Guid? ContractId,
    string WebType,
    string WebDetails,
    string Status,
    DateTime CreatedAt,
    string? UserFullName = null
);
