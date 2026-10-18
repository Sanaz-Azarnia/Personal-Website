using MediatR;
using Application.Common;
using Application.Interfaces;
using Application.Features.Messages.DTOs;
using Application.Features.Messages.Extensions;

namespace Application.Features.Messages.Queries;

public class GetAllMessagesForAdminQueryHandler 
    : IRequestHandler<GetAllMessagesForAdminQuery, PagedResult<MessageDto>>
{
    private readonly IMessageRepository _repository;

    public GetAllMessagesForAdminQueryHandler(IMessageRepository repository)
        => _repository = repository;

    public async Task<PagedResult<MessageDto>> Handle(
        GetAllMessagesForAdminQuery request, CancellationToken ct)
    {
        var (items, total) = await _repository.GetPagedAsync(
            unreadOnly: request.UnreadOnly,
            userIdFilter: null,
            page: request.Page,
            pageSize: request.PageSize,
            ct: ct);

        return new PagedResult<MessageDto>(
            items.Select(m => m.ToDto()).ToList(),
            total, request.Page, request.PageSize);
    }
}