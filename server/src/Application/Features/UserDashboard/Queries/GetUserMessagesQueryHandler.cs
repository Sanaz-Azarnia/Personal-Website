using MediatR;
using Application.Common;
using Application.Interfaces;
using Application.Features.Messages.DTOs;
using Application.Features.Messages.Extensions;

namespace Application.Features.UserDashboard.Queries;

public class GetUserMessagesQueryHandler 
    : IRequestHandler<GetUserMessagesQuery, PagedResult<MessageDto>>
{
    private readonly IMessageRepository _repository;

    public GetUserMessagesQueryHandler(IMessageRepository repository)
        => _repository = repository;

    public async Task<PagedResult<MessageDto>> Handle(
        GetUserMessagesQuery request, CancellationToken ct)
    {
        var (items, total) = await _repository.GetPagedAsync(
            unreadOnly: null,
            userIdFilter: request.UserId,
            page: request.Page,
            pageSize: request.PageSize,
            ct: ct);

        return new PagedResult<MessageDto>(
            items.Select(m => m.ToDto()).ToList(),
            total, request.Page, request.PageSize);
    }
}