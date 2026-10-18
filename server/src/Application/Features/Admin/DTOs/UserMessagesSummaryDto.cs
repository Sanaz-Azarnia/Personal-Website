using Application.Features.Messages.DTOs;

namespace Application.Features.Admin.DTOs;

public record UserMessagesSummaryDto(
    Guid UserId,
    string UserFullName,
    List<MessageDto> Messages
);
