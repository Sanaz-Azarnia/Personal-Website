using Domain.Enums;
using Domain.Exceptions;

namespace Domain.Entities;

public class CollaborationRequest 
{
    public Guid Id { get; private set; }
    public Guid UserId { get; private set; }
    public User User { get; private set; } = null!;
    public Guid? ContractId { get; private set; }
    public string WebType { get; private set; } = string.Empty;
    public string WebDetails { get; private set; } = string.Empty;
    public CollaborationRequestStatus Status { get; private set; }
    public DateTime CreatedAt { get; private set; }

    private CollaborationRequest() { }

    public static CollaborationRequest Create(Guid userId, string webType, string webDetails)
    {
        if (string.IsNullOrWhiteSpace(webType))
            throw new DomainException("Web Type can not be empty.");
        if (string.IsNullOrWhiteSpace(webDetails))
            throw new DomainException("Web Details can not be empty.");

        return new CollaborationRequest
        {
            Id = Guid.NewGuid(),
            UserId = userId,
            WebType = webType,
            WebDetails = webDetails,
            Status = CollaborationRequestStatus.Pending,
            CreatedAt = DateTime.UtcNow
        };
    }

    public void MarkInProgress()
    {
        if (Status != CollaborationRequestStatus.Pending)
            throw new DomainException("Only pending requests can move to InProgress.");
        Status = CollaborationRequestStatus.InProgress;
    }

    public void Approve(Guid contractId)
    {
        if (Status != CollaborationRequestStatus.InProgress)
            throw new DomainException("Only InProgress requests can be approved.");

        Status = CollaborationRequestStatus.Approved;
        ContractId = contractId;
    }

    public void Reject()
    {
        if (Status == CollaborationRequestStatus.Approved)
            throw new DomainException("Approved requests can not be rejected.");

        Status = CollaborationRequestStatus.Rejected;
    }

    public bool IsOwnedBy(Guid userId) => UserId == userId;
}
