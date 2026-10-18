using MediatR;
using Application.Features.Admin.DTOs;

namespace Application.Features.Admin.Queries;

public record GetUserMessagesQuery(Guid UserId) : IRequest<UserMessagesSummaryDto>;
