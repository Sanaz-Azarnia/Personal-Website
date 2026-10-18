using MediatR;

namespace Application.Features.Messages.Commands;

public record MarkAllAsReadCommand(
    Guid? UserId,    
    bool IsAdmin
) : IRequest<int>;