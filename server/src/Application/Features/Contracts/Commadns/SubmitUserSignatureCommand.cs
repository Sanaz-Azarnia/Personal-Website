using Application.Common;
using MediatR;
using Microsoft.AspNetCore.Http;

namespace Application.Features.Contracts.Commands;

public record SubmitUserSignatureCommand(
    Guid ContractId,
    Guid UserId,
    IFormFile PdfFile,
    IFormFile SignatureImage
) : IRequest<Result>;