using MediatR;
using Domain.Exceptions;
using Application.Interfaces;
using Application.Features.Admin.DTOs;
using Application.Features.Messages.DTOs;

namespace Application.Features.Admin.Queries;

public class GetUserMessagesQueryHandler 
    : IRequestHandler<GetUserMessagesQuery, UserMessagesSummaryDto>
{
    private readonly IUserRepository _userRepository;
    private readonly IMessageRepository _messageRepository;

    public GetUserMessagesQueryHandler(
        IUserRepository userRepository,
        IMessageRepository messageRepository)
    {
        _userRepository = userRepository;
        _messageRepository = messageRepository;
    }

    public async Task<UserMessagesSummaryDto> Handle(
        GetUserMessagesQuery request, CancellationToken ct)
    {
        var user = await _userRepository.GetByIdAsync(request.UserId, ct)
            ?? throw new DomainException("User not found.");

        var (items, _) = await _messageRepository.GetPagedAsync(
            userIdFilter: request.UserId,
            page: 1,
            pageSize: 1000, // همه رو بگیر
            ct: ct);

        var messages = items.Select(m => new MessageDto(
    m.Id, 
    m.UserId, 
    m.User != null ? $"{m.User.FirstName} {m.User.LastName}" : (string?)"Admin",
    m.User?.Email?.Value,
    m.ParentMessageId, 
    m.Content,
    m.IsFromAdmin, 
    m.IsReadByUser, 
    m.IsReadByAdmin, 
    m.CreatedAt
)).ToList();

        return new UserMessagesSummaryDto(
            user.Id, 
            $"{user.FirstName} {user.LastName}".Trim(), 
            messages);
    }
}