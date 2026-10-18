using MediatR;
using Application.Features.Contracts.DTOs;

namespace Application.Features.Contracts.Commands;

public record UpdateContractStatusCommand(
    Guid ContractId,
    string Status
) : IRequest<ContractDto>;