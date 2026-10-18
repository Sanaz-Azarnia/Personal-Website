using MediatR;
using Application.Common;
using Application.Interfaces;
using Application.Features.CollaborationRequests.DTOs;
using Domain.Enums;

namespace Application.Features.CollaborationRequests.Queries;

public class GetAllCollaborationRequestsQueryHandler 
    : IRequestHandler<GetAllCollaborationRequestsQuery, PagedResult<CollaborationRequestDto>>
{
    private readonly ICollaborationRequestRepository _repository;

    public GetAllCollaborationRequestsQueryHandler(ICollaborationRequestRepository repository)
    {
        _repository = repository;
    }

    public async Task<PagedResult<CollaborationRequestDto>> Handle(
        GetAllCollaborationRequestsQuery request, CancellationToken ct)
    {
        CollaborationRequestStatus? statusFilter = null;
        if (!string.IsNullOrEmpty(request.StatusFilter) 
            && Enum.TryParse<CollaborationRequestStatus>(request.StatusFilter, out var parsedStatus))
        {
            statusFilter = parsedStatus;
        }

        var (items, total) = await _repository.GetPagedAsync(
            statusFilter: statusFilter,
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