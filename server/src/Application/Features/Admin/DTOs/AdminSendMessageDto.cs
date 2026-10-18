namespace Application.Features.Admin.DTOs;

public record AdminSendMessageDto(
    Guid UserId,
    string Content,
    Guid? ParentMessageId = null
);
