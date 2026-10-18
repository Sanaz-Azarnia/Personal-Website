using Application.Common;
using MediatR;

namespace Application.Features.Auth.Commands.VerifyEmail;

public record VerifyEmailCommand(
    string Email,
    string Code
) : IRequest<Result<bool>>;