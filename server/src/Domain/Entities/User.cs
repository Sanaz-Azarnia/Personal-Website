using Domain.Enums;
using Domain.ValueObjects;
using Domain.Exceptions;

namespace Domain.Entities;

public class User 
{
    public Guid Id { get; private set; }
    public string FirstName { get; private set; } = string.Empty;
    public string LastName { get; private set; } = string.Empty;
    public string PasswordHash { get; private set; } = string.Empty;
    public Email Email { get; private set; } = null!;
    public PhoneNumber PhoneNumber { get; private set; } = null!;
    public bool IsEmailConfirmed { get; private set; }
    public UserRole Role { get; private set; }
    public bool IsActive { get; private set; } = true;
    public DateTime CreatedAt { get; private set; }
    public string? RefreshToken { get; private set; }
    public DateTime? RefreshTokenExpiresAt { get; private set; }
    public string? PreviousRefreshToken { get; private set; }
    public DateTime? PreviousRefreshTokenExpiresAt { get; private set; }
    
    public ICollection<Contract> Contracts { get; private set; } = new List<Contract>();
    public ICollection<CollaborationRequest> CollaborationRequests { get; private set; } = new List<CollaborationRequest>();
    public ICollection<Message> Messages { get; private set; } = new List<Message>();

    private User() { }

    public static User Register(string firstName, string lastName, string email, 
        string passwordHash, string phoneNumber)
    {
        if (string.IsNullOrWhiteSpace(firstName))
            throw new DomainException("First Name can not be empty.");
        if (string.IsNullOrWhiteSpace(lastName))
            throw new DomainException("Last Name can not be empty.");
        if (string.IsNullOrWhiteSpace(email))
            throw new DomainException("Email can not be empty.");
        if (string.IsNullOrWhiteSpace(passwordHash))
            throw new DomainException("PasswordHash can not be empty.");
        if (string.IsNullOrWhiteSpace(phoneNumber))
            throw new DomainException("Phone Number can not be empty.");

        return new User
        {
            Id = Guid.NewGuid(),
            FirstName = firstName,
            LastName = lastName,
            PasswordHash = passwordHash,
            Email = Email.Create(email),
            PhoneNumber = PhoneNumber.Create(phoneNumber),
            IsEmailConfirmed = false,
            Role = UserRole.User,
            CreatedAt = DateTime.UtcNow,
        };
    }

    public void ConfirmEmail() => IsEmailConfirmed = true;

    public void UpdateProfile(string firstName, string lastName, string phoneNumber)
    {
        if (string.IsNullOrWhiteSpace(firstName))
            throw new DomainException("First Name can not be empty.");
        if (string.IsNullOrWhiteSpace(lastName))
            throw new DomainException("Last Name can not be empty.");
        if (string.IsNullOrWhiteSpace(phoneNumber))
            throw new DomainException("Phone Number can not be empty.");

        FirstName = firstName;
        LastName = lastName;
        PhoneNumber = PhoneNumber.Create(phoneNumber);
    }

    public void SetActive(bool isActive) => IsActive = isActive;
    public void SetRole(UserRole role) => Role = role;
    public void SetRefreshToken(string token, DateTime expiresAt)
    {
    PreviousRefreshToken = null;
    PreviousRefreshTokenExpiresAt = null;
    RefreshToken = token;
    RefreshTokenExpiresAt = expiresAt;
    }

    public void RotateRefreshToken(string newToken, DateTime newExpiresAt)
     {
     
    PreviousRefreshToken = RefreshToken;
    PreviousRefreshTokenExpiresAt = RefreshTokenExpiresAt;

    RefreshToken = newToken;
    RefreshTokenExpiresAt = newExpiresAt;
     }
    public void RevokeRefreshToken()
    {
    RefreshToken = null;
    RefreshTokenExpiresAt = null;
    PreviousRefreshToken = null;
    PreviousRefreshTokenExpiresAt = null;
    }
}