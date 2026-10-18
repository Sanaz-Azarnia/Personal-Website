using MediatR;
using Application.Features.Messages.DTOs;

namespace Application.Features.Messages.Commands;

public record SendMessageCommand(
    Guid UserId,            
    string Content,
    bool IsFromAdmin,      
    Guid? ParentMessageId
) : IRequest<MessageDto>;