using Application.Features.Messages.DTOs;
using Domain.Entities;

namespace Application.Features.Messages.Extensions;

public static class MessageDtoExtensions
{
    public static MessageDto ToDto(this Message m) => new(
        m.Id,
        m.UserId,
        m.User != null ? $"{m.User.FirstName} {m.User.LastName}" : "Admin",
        m.User?.Email?.Value,
        m.ParentMessageId,
        m.Content,
        m.IsFromAdmin,
        m.IsReadByUser,
        m.IsReadByAdmin,
        m.CreatedAt
    );
}