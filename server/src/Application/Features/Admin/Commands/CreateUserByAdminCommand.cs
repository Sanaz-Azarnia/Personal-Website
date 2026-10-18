using MediatR;
using Application.Features.Admin.DTOs;

namespace Application.Features.Admin.Commands;

public record CreateUserByAdminCommand(
    string Email,
    string Password,
    string FullName,
    string? Phone,
    bool IsAdmin
) : IRequest<UserListItemDto>;
