using MediatR;
using Application.Features.Messages.DTOs;

namespace Application.Features.UserDashboard.Commands;

public record UserSendMessageCommand(
    Guid UserId,
    string Content,
    Guid? ParentMessageId = null
) : IRequest<MessageDto>;
