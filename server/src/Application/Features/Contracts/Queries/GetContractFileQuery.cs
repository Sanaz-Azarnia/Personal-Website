using MediatR;

namespace Application.Features.Contracts.Queries;

public record GetContractFileQuery(
    Guid ContractId,
    Guid UserId,
    bool IsAdmin
) : IRequest<Stream>;