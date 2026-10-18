using MediatR;
using Application.Features.Messages.DTOs;

public record GetMessageByIdQuery(
    Guid Id,
    Guid CurrentUserId,
    bool IsAdmin
) : IRequest<MessageDto?>;