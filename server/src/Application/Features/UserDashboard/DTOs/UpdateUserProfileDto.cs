namespace Application.Features.UserDashboard.DTOs;

public record UpdateUserProfileDto(
    string FirstName,
    string LastName,
    string PhoneNumber
);
