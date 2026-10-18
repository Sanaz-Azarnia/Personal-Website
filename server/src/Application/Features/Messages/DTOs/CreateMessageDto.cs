namespace Application.Features.Messages.DTOs;

public record CreateMessageDto(
    string Content,
    Guid? ParentMessageId = null,
    Guid? TargetUserId = null
);
