using MediatR;
using Application.Common;
using Application.Interfaces;
using Application.Features.CollaborationRequests.DTOs;

namespace Application.Features.CollaborationRequests.Queries;

public class GetUserCollaborationRequestsQueryHandler 
    : IRequestHandler<GetUserCollaborationRequestsQuery, PagedResult<CollaborationRequestDto>>
{
    private readonly ICollaborationRequestRepository _repository;

    public GetUserCollaborationRequestsQueryHandler(ICollaborationRequestRepository repository)
    {
        _repository = repository;
    }

    public async Task<PagedResult<CollaborationRequestDto>> Handle(
        GetUserCollaborationRequestsQuery request, CancellationToken ct)
    {
        var (items, total) = await _repository.GetPagedAsync(
            userId: request.UserId,
            page: request.Page,
            pageSize: request.PageSize,
            ct: ct);

        var dtos = items.Select(c => new CollaborationRequestDto(
            c.Id, c.UserId, c.ContractId, c.WebType, c.WebDetails, 
            c.Status.ToString(), c.CreatedAt,
            c.User != null ? $"{c.User.FirstName} {c.User.LastName}" : null
        )).ToList();

        return new PagedResult<CollaborationRequestDto>(dtos, total, request.Page, request.PageSize);
    }
}