using MediatR;
using Application.Features.UserDashboard.DTOs;

namespace Application.Features.UserDashboard.Queries;

public record GetUserProfileQuery(Guid UserId) : IRequest<UserProfileDto>;
