using MediatR;
using Application.Common;
using Application.Interfaces;
using Application.Features.Contracts.DTOs;

namespace Application.Features.Contracts.Queries;

public class GetUserContractsQueryHandler 
    : IRequestHandler<GetUserContractsQuery, PagedResult<ContractDto>>
{
    private readonly IContractRepository _repository;

    public GetUserContractsQueryHandler(IContractRepository repository)
    {
        _repository = repository;
    }

    public async Task<PagedResult<ContractDto>> Handle(
        GetUserContractsQuery request, CancellationToken ct)
    {
        var (items, total) = await _repository.GetPagedAsync(
            userId: request.UserId,
            page: request.Page,
            pageSize: request.PageSize,
            ct: ct);

        var dtos = items.Select(c => new ContractDto(
            c.Id, c.UserId, c.Title, 
            c.Status.ToString(), c.MinioObjectKey, 
            c.CreatedAt, c.SignedAt,
            c.UserSubmittedPdfKey, c.UserSignatureImageKey,
            c.User != null ? $"{c.User.FirstName} {c.User.LastName}" : null
        )).ToList();

        return new PagedResult<ContractDto>(dtos, total, request.Page, request.PageSize);
    }
}