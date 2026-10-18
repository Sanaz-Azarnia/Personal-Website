namespace Application.Features.UserDashboard.DTOs;

public record UserProfileDto(
    Guid Id,
    string FirstName,
    string LastName,
    string Email,
    string PhoneNumber,
    bool IsEmailConfirmed,
    string Role,
    DateTime CreatedAt
);
