namespace Application.Features.CollaborationRequests.DTOs;

public record UpdateCollaborationRequestStatusDto(
    string Status,  // "InProgress", "Approved", "Rejected"
    Guid? ContractId = null  // فقط برای Approve
);
