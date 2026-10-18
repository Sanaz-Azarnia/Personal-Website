using Application.Common;
using Application.Interfaces;
using Domain.Entities;
using MediatR;

namespace Application.Features.Contracts.Commands;

public class AttachContractFileCommandHandler : IRequestHandler<AttachContractFileCommand, Result>
{
    private readonly IRepository<Contract> _contractRepository;
    private readonly IFileStorageService _fileService;
    private readonly IUnitOfWork _unitOfWork;

    public AttachContractFileCommandHandler(
        IRepository<Contract> contractRepository,
        IFileStorageService fileService,
        IUnitOfWork unitOfWork)
    {
        _contractRepository = contractRepository;
        _fileService = fileService;
        _unitOfWork = unitOfWork;
    }

    public async Task<Result> Handle(AttachContractFileCommand request, CancellationToken cancellationToken)
    {
        var contract = await _contractRepository.GetByIdAsync(request.ContractId);
        if (contract == null)
            return Result.Failure("Contract not found");

        try
        {
            using var memoryStream = new MemoryStream();
            await request.FileStream.CopyToAsync(memoryStream, cancellationToken);
            memoryStream.Position = 0;

            var objectKey = $"contracts/{request.ContractId}/template_{Guid.NewGuid()}.pdf";
            await _fileService.UploadAsync(memoryStream, objectKey, request.ContentType, cancellationToken);

            contract.AttachFile(objectKey);
            await _unitOfWork.SaveChangesAsync(cancellationToken);

            return Result.Success();
        }
        catch (Exception ex)
        {
            return Result.Failure($"Failed to attach file: {ex.Message}");
        }
    }
}