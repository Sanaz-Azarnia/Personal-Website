using MediatR;
using Application.Features.CollaborationRequests.DTOs;

namespace Application.Features.CollaborationRequests.Commands;

public record CreateCollaborationRequestCommand(
    Guid UserId,
    string WebType,
    string WebDetails
) : IRequest<CollaborationRequestDto>;
