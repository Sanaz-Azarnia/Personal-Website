using MediatR;

namespace Application.Features.Admin.Commands;

public record DeleteMessageByAdminCommand(Guid MessageId) : IRequest<bool>;
