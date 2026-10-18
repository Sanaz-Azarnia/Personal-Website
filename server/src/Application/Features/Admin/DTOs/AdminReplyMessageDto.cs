namespace Application.Features.Admin.DTOs;

public record AdminReplyMessageDto(
    Guid OriginalMessageId,
    string Content
);
