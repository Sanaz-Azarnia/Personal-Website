using MediatR;

namespace Application.Features.CollaborationRequests.Commands;

public record DeleteCollaborationRequestCommand(Guid Id) : IRequest<bool>;