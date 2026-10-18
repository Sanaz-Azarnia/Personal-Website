using MediatR;

namespace Application.Features.Messages.Commands;

public record MarkAsReadCommand(
    Guid MessageId,
    Guid UserId,       
    bool IsAdmin       
) : IRequest<bool>;