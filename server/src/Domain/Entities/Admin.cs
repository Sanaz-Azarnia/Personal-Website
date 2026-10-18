using Domain.Exceptions;

namespace Domain.Entities;

public class Admin
{
    public Guid Id { get; private set; }
    public Guid UserId { get; private set; }  // لینک به User
    public string FullName { get; private set; } = string.Empty;
    public string? Phone { get; private set; }
    public DateTime CreatedAt { get; private set; }

    private Admin() { }

    public static Admin Create(Guid userId, string fullName, string? phone = null)
    {
        if (string.IsNullOrWhiteSpace(fullName))
            throw new DomainException("Full name is required.");

        return new Admin
        {
            Id = Guid.NewGuid(),
            UserId = userId,
            FullName = fullName.Trim(),
            Phone = phone,
            CreatedAt = DateTime.UtcNow
        };
    }

    public void Update(string fullName, string? phone)
    {
        if (string.IsNullOrWhiteSpace(fullName))
            throw new DomainException("Full name is required.");

        FullName = fullName.Trim();
        Phone = phone;
    }
}
