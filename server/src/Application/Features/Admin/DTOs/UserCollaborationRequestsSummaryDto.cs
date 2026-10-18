using Application.Features.CollaborationRequests.DTOs;

namespace Application.Features.Admin.DTOs;

public record UserCollaborationRequestsSummaryDto(
    Guid UserId,
    string UserFullName,
    List<CollaborationRequestDto> Requests
);
