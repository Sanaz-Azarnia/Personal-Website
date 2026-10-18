using MediatR;
using Application.Common;
using Application.Features.Contracts.DTOs;

namespace Application.Features.Contracts.Queries;

public record GetAllContractsQuery(
    int Page = 1,
    int PageSize = 50,
    string? StatusFilter = null
) : IRequest<PagedResult<ContractDto>>;