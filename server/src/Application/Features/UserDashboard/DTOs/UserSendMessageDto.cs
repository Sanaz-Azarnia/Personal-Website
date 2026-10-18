namespace Application.Features.UserDashboard.DTOs;

public record UserSendMessageDto(
    string Content,
    Guid? ParentMessageId = null
);
