using MediatR;
using Application.Features.UserDashboard.DTOs;

namespace Application.Features.UserDashboard.Queries;

public record GetUserDashboardSummaryQuery(Guid UserId) : IRequest<UserDashboardSummaryDto>;
