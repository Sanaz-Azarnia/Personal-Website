using Domain.Exceptions;

namespace Domain.Entities;

public class EmailVerificationToken
{
    public Guid Id { get; private set; }
    public Guid UserId { get; private set; }
    public string Token { get; private set; } = string.Empty;
    public DateTime ExpiresAt { get; private set; }
    public bool IsUsed { get; private set; }
    public DateTime CreatedAt { get; private set; }

    private EmailVerificationToken() { }

    public static EmailVerificationToken Create(Guid userId, string token, int expiryHours = 24)
    {
        if (string.IsNullOrWhiteSpace(token))
            throw new DomainException("Token cannot be empty.");

        if (expiryHours <= 0)
            throw new DomainException("Expiry hours must be greater than zero.");

        return new EmailVerificationToken
        {
            Id = Guid.NewGuid(),
            UserId = userId,
            Token = token,
            ExpiresAt = DateTime.UtcNow.AddHours(expiryHours),
            IsUsed = false,
            CreatedAt = DateTime.UtcNow
        };
    }

    public bool IsValid(string token) => 
        !IsUsed && Token == token && DateTime.UtcNow < ExpiresAt;

    public void MarkAsUsed() => IsUsed = true;
}