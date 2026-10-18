using MediatR;
using Application.Features.CollaborationRequests.DTOs;

namespace Application.Features.CollaborationRequests.Commands;

public record UpdateCollaborationRequestStatusCommand(
    Guid RequestId,
    string Status,
    Guid? ContractId = null
) : IRequest<CollaborationRequestDto>;
