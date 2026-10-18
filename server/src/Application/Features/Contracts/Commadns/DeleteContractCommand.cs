using MediatR;

namespace Application.Features.Contracts.Commands;

public record DeleteContractCommand(Guid Id) : IRequest<bool>;