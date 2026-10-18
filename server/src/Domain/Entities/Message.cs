using Domain.Exceptions;

namespace Domain.Entities;

public class Message 
{
    public Guid Id { get; private set; }
    public Guid UserId { get; private set; }
    public User User { get; private set; } = null!;  
    public Guid? ParentMessageId { get; private set; }  
    public string Content { get; private set; } = string.Empty;
    public bool IsFromAdmin { get; private set; }
    public bool IsReadByUser { get; private set; }  
    public bool IsReadByAdmin { get; private set; }  
    public DateTime CreatedAt { get; private set; }

    private Message() { }

    public static Message Create(Guid userId, string content, bool isFromAdmin, Guid? parentMessageId = null)
    {
        if (string.IsNullOrWhiteSpace(content))
            throw new DomainException("Content can not be empty.");

        return new Message
        {
            Id = Guid.NewGuid(),
            UserId = userId,
            ParentMessageId = parentMessageId,
            Content = content,
            IsFromAdmin = isFromAdmin,
            IsReadByUser = !isFromAdmin,    
            IsReadByAdmin = isFromAdmin,    
            CreatedAt = DateTime.UtcNow
        };
    }

    public void MarkAsRead(bool byAdmin)
    {
        if (byAdmin)
            IsReadByAdmin = true;
        else
            IsReadByUser = true;
    }

    public bool IsOwnedBy(Guid userId) => UserId == userId;
}