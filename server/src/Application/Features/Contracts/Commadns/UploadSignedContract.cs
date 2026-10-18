using MediatR;
using Application.Features.Contracts.DTOs;
using Microsoft.AspNetCore.Http;

namespace Application.Features.Contracts.Commands;

public record UploadSignedContractCommand(
    Guid ContractId,
    Guid UserId,
    IFormFile SignedFile
) : IRequest<ContractDto>;