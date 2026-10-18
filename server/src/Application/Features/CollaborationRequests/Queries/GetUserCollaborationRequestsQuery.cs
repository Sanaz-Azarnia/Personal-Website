using MediatR;
using Application.Common;
using Application.Features.CollaborationRequests.DTOs;

namespace Application.Features.CollaborationRequests.Queries;

public record GetUserCollaborationRequestsQuery(
    Guid UserId,
    int Page = 1,
    int PageSize = 20
) : IRequest<PagedResult<CollaborationRequestDto>>;
