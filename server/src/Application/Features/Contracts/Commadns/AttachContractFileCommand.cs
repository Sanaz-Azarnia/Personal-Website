using Application.Common;
using MediatR;

namespace Application.Features.Contracts.Commands;

public record AttachContractFileCommand(
    Guid ContractId,
    Stream FileStream,
    string FileName,
    string ContentType
) : IRequest<Result>;