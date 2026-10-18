using MediatR;
using Application.Features.Admin.DTOs;

namespace Application.Features.Admin.Queries;

public record GetUserContractsQuery(Guid UserId) : IRequest<UserContractsSummaryDto>;
