using MediatR;
using Application.Features.Messages.DTOs;

namespace Application.Features.Admin.Commands;

public record AdminReplyMessageCommand(
    Guid AdminId,
    Guid OriginalMessageId,
    string Content
) : IRequest<MessageDto>;
