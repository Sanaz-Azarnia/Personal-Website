using MediatR;
using Application.Common;
using Application.Interfaces;
using Application.Features.Contracts.DTOs;
using Domain.Enums;

namespace Application.Features.Contracts.Queries;

public class GetAllContractsQueryHandler 
    : IRequestHandler<GetAllContractsQuery, PagedResult<ContractDto>>
{
    private readonly IContractRepository _repository;

    public GetAllContractsQueryHandler(IContractRepository repository)
    {
        _repository = repository;
    }

    public async Task<PagedResult<ContractDto>> Handle(
        GetAllContractsQuery request, CancellationToken ct)
    {
        ContractStatus? statusFilter = null;
        if (!string.IsNullOrEmpty(request.StatusFilter) 
            && Enum.TryParse<ContractStatus>(request.StatusFilter, out var parsedStatus))
        {
            statusFilter = parsedStatus;
        }

        var (items, total) = await _repository.GetPagedAsync(
            statusFilter: statusFilter,
            page: request.Page,
            pageSize: request.PageSize,
            ct: ct);

        var dtos = items.Select(c => new ContractDto(
            c.Id, c.UserId, c.Title, c.Status.ToString(),
            c.MinioObjectKey, c.CreatedAt, c.SignedAt,
            c.UserSubmittedPdfKey, c.UserSignatureImageKey,
            c.User != null ? $"{c.User.FirstName} {c.User.LastName}" : null
        )).ToList();

        return new PagedResult<ContractDto>(dtos, total, request.Page, request.PageSize);
    }
}