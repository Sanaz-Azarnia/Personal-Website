namespace Application.Features.Messages.DTOs;

public record MessageDto(
    Guid Id,
    Guid UserId,
    string? UserFullName,    
    string? UserEmail,      
    Guid? ParentMessageId,
    string Content,
    bool IsFromAdmin,
    bool IsReadByUser,
    bool IsReadByAdmin,
    DateTime CreatedAt
);