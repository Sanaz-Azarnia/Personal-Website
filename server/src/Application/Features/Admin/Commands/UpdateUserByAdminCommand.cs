using MediatR;
using Application.Features.Admin.DTOs;

namespace Application.Features.Admin.Commands;

public record UpdateUserByAdminCommand(
    Guid UserId,
    string FullName,
    string? Phone,
    bool IsActive
) : IRequest<UserListItemDto>;
