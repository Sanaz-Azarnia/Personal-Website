using Application.Common;
using Application.Interfaces;
using Domain.Entities;
using Domain.Enums;
using MediatR;

namespace Application.Features.Contracts.Commands;

public class SubmitUserSignatureCommandHandler : IRequestHandler<SubmitUserSignatureCommand, Result>
{
    private readonly IRepository<Contract> _repository;
    private readonly IFileStorageService _fileService;
    private readonly IUnitOfWork _unitOfWork;

    public SubmitUserSignatureCommandHandler(
        IRepository<Contract> repository,
        IFileStorageService fileService,
        IUnitOfWork unitOfWork)
    {
        _repository = repository;
        _fileService = fileService;
        _unitOfWork = unitOfWork;
    }

    public async Task<Result> Handle(SubmitUserSignatureCommand request, CancellationToken ct)
    {
        var contract = await _repository.GetByIdAsync(request.ContractId, ct);

        if (contract == null)
            return Result.Failure("Contract not found");

        if (!contract.IsOwnedBy(request.UserId))
            return Result.Failure("Unauthorized");

        if (contract.Status != ContractStatus.PendingSignature)
            return Result.Failure("Contract is not in pending signature status");

        if (request.PdfFile == null || request.PdfFile.Length == 0)
            return Result.Failure("PDF file is required");

        if (request.SignatureImage == null || request.SignatureImage.Length == 0)
            return Result.Failure("Signature image is required");

        if (request.PdfFile.ContentType != "application/pdf")
            return Result.Failure("Only PDF files are allowed");

        var allowedImageTypes = new[] { "image/jpeg", "image/png", "image/webp" };
        if (!allowedImageTypes.Contains(request.SignatureImage.ContentType))
            return Result.Failure("Only JPG, PNG or WebP images are allowed");

        try
        {
            var pdfExtension = ".pdf";
            var signatureExtension = GetSafeExtension(request.SignatureImage.FileName);

            var pdfKey = $"contracts/{request.ContractId}/user-pdf_{Guid.NewGuid()}{pdfExtension}";
            var signatureKey = $"contracts/{request.ContractId}/user-signature_{Guid.NewGuid()}{signatureExtension}";

            await using var pdfStream = request.PdfFile.OpenReadStream();
            await _fileService.UploadAsync(pdfStream, pdfKey, "application/pdf", ct);

            await using var signatureStream = request.SignatureImage.OpenReadStream();
            await _fileService.UploadAsync(signatureStream, signatureKey, request.SignatureImage.ContentType, ct);

            contract.SubmitUserSignature(pdfKey, signatureKey);

            _repository.Update(contract);
            await _unitOfWork.SaveChangesAsync(ct);

            return Result.Success();
        }
        catch (Exception ex)
        {
            return Result.Failure($"Failed to submit signature: {ex.Message}");
        }
    }

    private string GetSafeExtension(string fileName)
    {
        var ext = Path.GetExtension(fileName)?.ToLowerInvariant() ?? "";
        var allowed = new[] { ".jpg", ".jpeg", ".png", ".webp" };
        return allowed.Contains(ext) ? ext : ".png";
    }
}