using MediatR;
using Application.Features.Contracts.DTOs;

namespace Application.Features.Contracts.Queries;

public record GetContractByIdQuery(
    Guid Id, 
    Guid CurrentUserId, 
    bool IsAdmin
) : IRequest<ContractDto?>;