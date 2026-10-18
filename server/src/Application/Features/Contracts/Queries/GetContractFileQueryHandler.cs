using MediatR;
using Domain.Entities;
using Domain.Exceptions;
using Application.Interfaces;

namespace Application.Features.Contracts.Queries;

public class GetContractFileQueryHandler : IRequestHandler<GetContractFileQuery, Stream>
{
    private readonly IRepository<Contract> _repository;
    private readonly IFileStorageService _fileService;

    public GetContractFileQueryHandler(IRepository<Contract> repository, IFileStorageService fileService)
    {
        _repository = repository;
        _fileService = fileService;
    }

    public async Task<Stream> Handle(GetContractFileQuery request, CancellationToken ct)
    {
        var contract = await _repository.GetByIdAsync(request.ContractId, ct)
            ?? throw new DomainException("Contract not found.");

        if (!contract.IsOwnedBy(request.UserId) && !request.IsAdmin)
            throw new UnauthorizedAccessException("Access denied.");

        if (string.IsNullOrEmpty(contract.MinioObjectKey))
            throw new DomainException("No file attached to this contract.");

        return await _fileService.DownloadAsync(contract.MinioObjectKey, ct);
    }
}