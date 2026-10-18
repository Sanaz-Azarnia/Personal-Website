using MediatR;
using Application.Common;
using Application.Features.Contracts.DTOs;

namespace Application.Features.UserDashboard.Queries;

public record GetUserContractsQuery(
    Guid UserId,
    int Page = 1,
    int PageSize = 20
) : IRequest<PagedResult<ContractDto>>;
