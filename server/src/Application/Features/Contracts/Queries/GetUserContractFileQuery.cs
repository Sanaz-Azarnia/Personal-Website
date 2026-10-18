using MediatR;

namespace Application.Features.Contracts.Queries;

public record GetUserContractFileQuery(
    Guid ContractId,
    string FileType,    
    Guid CurrentUserId,
    bool IsAdmin
) : IRequest<Stream>;