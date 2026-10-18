using MediatR;
using Application.Features.Admin.DTOs;

namespace Application.Features.Admin.Queries;

public record GetUserCollaborationRequestsQuery(Guid UserId) : IRequest<UserCollaborationRequestsSummaryDto>;
