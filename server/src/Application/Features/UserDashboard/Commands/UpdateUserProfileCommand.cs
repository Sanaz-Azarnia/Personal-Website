using MediatR;
using Application.Features.UserDashboard.DTOs;

namespace Application.Features.UserDashboard.Commands;

public record UpdateUserProfileCommand(
    Guid UserId,
    string FirstName,
    string LastName,
    string PhoneNumber
) : IRequest<UserProfileDto>;
