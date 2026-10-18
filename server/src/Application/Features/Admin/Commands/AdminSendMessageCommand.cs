using MediatR;
using Application.Features.Messages.DTOs;

namespace Application.Features.Admin.Commands;

public record AdminSendMessageCommand(
    Guid AdminId,
    Guid UserId,
    string Content,
    Guid? ParentMessageId = null
) : IRequest<MessageDto>;
