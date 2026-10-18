using Application.Common;
using Application.Features.Auth.DTOs;
using MediatR;

namespace Application.Features.Auth.Commands.Register;

public record RegisterCommand(
    string FirstName,
    string LastName,
    string Email,
    string Password,
    string PhoneNumber
) : IRequest<Result<RegisterResponseDto>>;