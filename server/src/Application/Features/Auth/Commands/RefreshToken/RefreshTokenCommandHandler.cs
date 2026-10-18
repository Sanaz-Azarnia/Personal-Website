using Application.Common;
using Application.Features.Auth.Commands.RefreshToken;
using Application.Features.Auth.DTOs;
using Application.Interfaces;
using MediatR;

namespace Application.Features.Auth.Commands.RefreshToken;

public class RefreshTokenCommandHandler
    : IRequestHandler<RefreshTokenCommand, Result<AuthResponseDto>>
{
    private readonly IUserRepository _userRepository;
    private readonly IJwtService _jwtService;
    private readonly IUnitOfWork _unitOfWork;

    public RefreshTokenCommandHandler(
        IUserRepository userRepository,
        IJwtService jwtService,
        IUnitOfWork unitOfWork)
    {
        _userRepository = userRepository;
        _jwtService = jwtService;
        _unitOfWork = unitOfWork;
    }

    public async Task<Result<AuthResponseDto>> Handle(
        RefreshTokenCommand request, CancellationToken ct)
    {
        if (string.IsNullOrWhiteSpace(request.RefreshToken))
            return Result<AuthResponseDto>.Failure("Refresh token is required.");

        var user = await _userRepository.GetByRefreshTokenAsync(request.RefreshToken, ct);
        if (user == null)
            return Result<AuthResponseDto>.Failure("Invalid refresh token.");

        var isCurrentToken = user.RefreshToken == request.RefreshToken;

        var expiresAt = isCurrentToken
            ? user.RefreshTokenExpiresAt
            : user.PreviousRefreshTokenExpiresAt;

        if (expiresAt == null || expiresAt <= DateTime.UtcNow)
            return Result<AuthResponseDto>.Failure("Refresh token has expired.");

         
        if (!user.IsEmailConfirmed)
            return Result<AuthResponseDto>.Failure("Email is not confirmed.");

        if (!user.IsActive)
            return Result<AuthResponseDto>.Failure("User account is disabled.");

        var refreshTokenToReturn = user.RefreshToken!;

        var rotateWithin = RefreshTokenPolicy.Lifetime - RefreshTokenPolicy.RotateAfter;

        if (isCurrentToken &&
            user.RefreshTokenExpiresAt.HasValue &&
            user.RefreshTokenExpiresAt.Value <= DateTime.UtcNow.Add(rotateWithin))
        {
            var newRefreshToken = _jwtService.GenerateRefreshToken();

            user.RotateRefreshToken(
                newRefreshToken,
                DateTime.UtcNow.Add(RefreshTokenPolicy.Lifetime));

            await _unitOfWork.SaveChangesAsync(ct);

            refreshTokenToReturn = newRefreshToken;
        }

        var newAccessToken = _jwtService.GenerateToken(user);

        return Result<AuthResponseDto>.Success(new AuthResponseDto(
            user.Id,
            user.Email.Value,
            user.FirstName,
            user.LastName,
            user.Role.ToString(),
            newAccessToken,
            refreshTokenToReturn));
    }
}