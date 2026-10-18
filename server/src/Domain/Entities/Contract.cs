using Domain.Enums;
using Domain.Exceptions;

namespace Domain.Entities;

public class Contract
{
    public Guid Id { get; private set; }
    public Guid UserId { get; private set; }
    public User User { get; private set; } = null!;
    public Guid? CreatedByAdminId { get; private set; }
    public string Title { get; private set; } = string.Empty;
    public ContractStatus Status { get; private set; }
    public string MinioObjectKey { get; private set; } = string.Empty;
    public DateTime CreatedAt { get; private set; }
    public DateTime? SignedAt { get; private set; }
    public string? UserSubmittedPdfKey { get; private set; }
    public string? UserSignatureImageKey { get; private set; }

    private Contract() { }

    public static Contract Create(Guid userId, string title, Guid? createdByAdminId = null)
    {
        if (string.IsNullOrWhiteSpace(title))
            throw new DomainException("Title can not be empty.");

        return new Contract
        {
            Id = Guid.NewGuid(),
            UserId = userId,
            Title = title,
            Status = ContractStatus.Draft,
            CreatedAt = DateTime.UtcNow,
            CreatedByAdminId = createdByAdminId
        };
    }

    public void AttachFile(string minioObjectKey)
    {
        if (string.IsNullOrWhiteSpace(minioObjectKey))
            throw new DomainException("The key is invalid.");
        MinioObjectKey = minioObjectKey;
    }

     
    public void SubmitUserSignature(string pdfKey, string signatureImageKey)
    {
        if (Status != ContractStatus.PendingSignature)
            throw new DomainException("Contract is not waiting for signature.");
        if (string.IsNullOrWhiteSpace(pdfKey))
            throw new DomainException("PDF key is invalid.");
        if (string.IsNullOrWhiteSpace(signatureImageKey))
            throw new DomainException("Signature image key is invalid.");

        UserSubmittedPdfKey = pdfKey;
        UserSignatureImageKey = signatureImageKey;
    }

    public void SendForSignature()
    {
        if (Status != ContractStatus.Draft)
            throw new DomainException("Only draft contracts can be sent for signature.");
        if (string.IsNullOrEmpty(MinioObjectKey))
            throw new DomainException("Can not send for signature without an attached file.");
        Status = ContractStatus.PendingSignature;
    }

    public void Activate()
    {
        if (Status != ContractStatus.PendingSignature)
            throw new DomainException("Admin can only activate contracts in pending signature status.");
        Status = ContractStatus.Active;
        SignedAt = DateTime.UtcNow;
    }

    public void Complete()
    {
        if (Status != ContractStatus.Active)
            throw new DomainException("Only active contracts can be completed.");
        Status = ContractStatus.Completed;
    }

    public void Cancel()
    {
        if (Status == ContractStatus.Completed)
            throw new DomainException("Completed contract is not cancelable.");
        Status = ContractStatus.Cancelled;
    }

    public bool IsOwnedBy(Guid userId) => UserId == userId;
}