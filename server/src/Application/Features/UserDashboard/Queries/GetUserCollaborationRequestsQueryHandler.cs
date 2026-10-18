using MediatR;
using Application.Common;
using Application.Interfaces;
using Application.Features.CollaborationRequests.DTOs;
using Domain.Entities;

namespace Application.Features.UserDashboard.Queries;

public class GetUserCollaborationRequestsQueryHandler
    : IRequestHandler<GetUserCollaborationRequestsQuery, PagedResult<CollaborationRequestDto>>
{
    private readonly IRepository<CollaborationRequest> _repository;

    public GetUserCollaborationRequestsQueryHandler(IRepository<CollaborationRequest> repository)
    {
        _repository = repository;
    }

    public async Task<PagedResult<CollaborationRequestDto>> Handle(
        GetUserCollaborationRequestsQuery request, CancellationToken ct)
    {
        var (items, total) = await _repository.GetPagedAsync(
            predicate: r => r.UserId == request.UserId,
            orderBy: q => q.OrderByDescending(r => r.CreatedAt),
            page: request.Page,
            pageSize: request.PageSize,
            ct: ct);

        var dtos = items.Select(r => new CollaborationRequestDto(
            r.Id, r.UserId, r.ContractId, r.WebType, r.WebDetails,
            r.Status.ToString(), r.CreatedAt
        )).ToList();

        return new PagedResult<CollaborationRequestDto>(dtos, total, request.Page, request.PageSize);
    }
}