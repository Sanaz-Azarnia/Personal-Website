using MediatR;
using Application.Features.Contracts.DTOs;

namespace Application.Features.Contracts.Commands;

public record CreateContractCommand(
    Guid UserId,
    string Title
) : IRequest<ContractDto>;