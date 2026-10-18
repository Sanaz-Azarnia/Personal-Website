using MediatR;
using Application.Features.CollaborationRequests.DTOs;

namespace Application.Features.CollaborationRequests.Queries;

public record GetCollaborationRequestByIdQuery(
    Guid Id,
    Guid CurrentUserId,
    bool IsAdmin
) : IRequest<CollaborationRequestDto?>;