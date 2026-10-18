using MediatR;
using Application.Common;
using Application.Features.Messages.DTOs;

namespace Application.Features.Messages.Queries;

public record GetAllMessagesForAdminQuery(
    int Page = 1,
    int PageSize = 50,
    bool? UnreadOnly = null    
) : IRequest<PagedResult<MessageDto>>;