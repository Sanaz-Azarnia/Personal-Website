using MediatR;
using Domain.Entities;
using Domain.Exceptions;
using Domain.Enums;
using Application.Interfaces;
using Application.Features.Contracts.DTOs;

namespace Application.Features.Contracts.Commands;

public class UploadSignedContractCommandHandler : IRequestHandler<UploadSignedContractCommand, ContractDto>
{
    private readonly IRepository<Contract> _repository;
    private readonly IUnitOfWork _unitOfWork;
    private readonly IFileStorageService _fileService;

    public UploadSignedContractCommandHandler(
        IRepository<Contract> repository, 
        IUnitOfWork unitOfWork,
        IFileStorageService fileService)
    {
        _repository = repository;
        _unitOfWork = unitOfWork;
        _fileService = fileService;
    }

    public async Task<ContractDto> Handle(UploadSignedContractCommand request, CancellationToken ct)
    {
        var contract = await _repository.GetByIdAsync(request.ContractId, ct)
            ?? throw new DomainException("Contract not found.");

        if (!contract.IsOwnedBy(request.UserId))
            throw new UnauthorizedAccessException("You can only upload signed file for your own contracts.");

        if (contract.Status != ContractStatus.PendingSignature)
            throw new DomainException("Contract is not waiting for signature.");
        
        var objectName = $"contracts/{request.UserId}/{request.ContractId}/signed_{request.SignedFile.FileName}";

        await using var stream = request.SignedFile.OpenReadStream();

        var key = await _fileService.UploadAsync(stream, objectName, request.SignedFile.ContentType, ct);

        contract.AttachFile(key);

        _repository.Update(contract);
        await _unitOfWork.SaveChangesAsync(ct);

        return new ContractDto(
            contract.Id, contract.UserId, contract.Title, 
            contract.Status.ToString(), contract.MinioObjectKey, 
            contract.CreatedAt, contract.SignedAt,contract.UserSubmittedPdfKey, 
            contract.UserSignatureImageKey
        );
    }
}