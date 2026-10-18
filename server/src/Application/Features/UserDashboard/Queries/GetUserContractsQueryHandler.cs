using MediatR;
using Application.Common;
using Application.Interfaces;
using Application.Features.Contracts.DTOs;
using Domain.Entities;

namespace Application.Features.UserDashboard.Queries;

public class GetUserContractsQueryHandler : IRequestHandler<GetUserContractsQuery, PagedResult<ContractDto>>
{
    private readonly IRepository<Contract> _repository;

    public GetUserContractsQueryHandler(IRepository<Contract> repository)
    {
        _repository = repository;
    }

    public async Task<PagedResult<ContractDto>> Handle(GetUserContractsQuery request, CancellationToken ct)
    {
        var (items, total) = await _repository.GetPagedAsync(
            predicate: c => c.UserId == request.UserId,
            orderBy: q => q.OrderByDescending(c => c.CreatedAt),
            page: request.Page,
            pageSize: request.PageSize,
            ct: ct);

        var dtos = items.Select(c => new ContractDto(
            c.Id, c.UserId, c.Title, c.Status.ToString(),
            c.MinioObjectKey, c.CreatedAt, c.SignedAt,
            c.UserSubmittedPdfKey, c.UserSignatureImageKey
        )).ToList();

        return new PagedResult<ContractDto>(dtos, total, request.Page, request.PageSize);
    }
}