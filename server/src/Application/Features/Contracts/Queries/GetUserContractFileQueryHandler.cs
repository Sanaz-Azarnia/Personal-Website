using MediatR;
using Domain.Entities;
using Domain.Exceptions;
using Application.Interfaces;

namespace Application.Features.Contracts.Queries;

public class GetUserContractFileQueryHandler : IRequestHandler<GetUserContractFileQuery, Stream>
{
    private readonly IRepository<Contract> _repository;
    private readonly IFileStorageService _fileService;

    public GetUserContractFileQueryHandler(
        IRepository<Contract> repository,
        IFileStorageService fileService)
    {
        _repository = repository;
        _fileService = fileService;
    }

    public async Task<Stream> Handle(GetUserContractFileQuery request, CancellationToken ct)
    {
        var contract = await _repository.GetByIdAsync(request.ContractId, ct)
            ?? throw new DomainException("Contract not found.");

        if (!request.IsAdmin && !contract.IsOwnedBy(request.CurrentUserId))
            throw new UnauthorizedAccessException("Access denied.");

        var key = request.FileType == "pdf"
            ? contract.UserSubmittedPdfKey
            : contract.UserSignatureImageKey;

        if (string.IsNullOrEmpty(key))
            throw new DomainException("File not found.");

        return await _fileService.DownloadAsync(key, ct);
    }
}