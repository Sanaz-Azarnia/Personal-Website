using MediatR;
using Application.Common;
using Application.Features.Messages.DTOs;

namespace Application.Features.UserDashboard.Queries;

public record GetUserMessagesQuery(
    Guid UserId,
    int Page = 1,
    int PageSize = 20
) : IRequest<PagedResult<MessageDto>>;
