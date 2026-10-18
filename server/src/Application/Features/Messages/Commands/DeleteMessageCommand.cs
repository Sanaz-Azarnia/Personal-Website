using MediatR;
public record DeleteMessageCommand(Guid Id) : IRequest<bool>;