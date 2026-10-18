using MediatR;

namespace Application.Features.Admin.Commands;

public record DeleteUserByAdminCommand(Guid UserId) : IRequest<bool>;
