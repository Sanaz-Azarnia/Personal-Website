using MediatR;
using Application.Common;
using Application.Features.CollaborationRequests.DTOs;

namespace Application.Features.CollaborationRequests.Queries;

public record GetAllCollaborationRequestsQuery(
    int Page = 1,
    int PageSize = 50,
    string? StatusFilter = null
) : IRequest<PagedResult<CollaborationRequestDto>>;
