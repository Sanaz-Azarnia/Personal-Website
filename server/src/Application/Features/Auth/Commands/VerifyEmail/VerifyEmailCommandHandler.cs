using Application.Common;
using Application.Interfaces;
using MediatR;

namespace Application.Features.Auth.Commands.VerifyEmail;

public class VerifyEmailCommandHandler : IRequestHandler<VerifyEmailCommand, Result<bool>>
{
    private readonly IUserRepository _userRepository;
    private readonly IEmailVerificationTokenRepository _tokenRepository;
    private readonly IUnitOfWork _unitOfWork;

    public VerifyEmailCommandHandler(
        IUserRepository userRepository,
        IEmailVerificationTokenRepository tokenRepository,
        IUnitOfWork unitOfWork)
    {
        _userRepository = userRepository;
        _tokenRepository = tokenRepository;
        _unitOfWork = unitOfWork;
    }

    public async Task<Result<bool>> Handle(VerifyEmailCommand request, CancellationToken ct)
    {
        var user = await _userRepository.GetByEmailAsync(request.Email, ct);
        if (user == null)
            return Result<bool>.Failure("User not found.");

        if (user.IsEmailConfirmed)
            return Result<bool>.Failure("Email is already confirmed.");

        var token = await _tokenRepository.GetValidTokenAsync(user.Id, request.Code, ct);
        if (token == null)
            return Result<bool>.Failure("Invalid or expired verification code.");

        user.ConfirmEmail();
        token.MarkAsUsed();
        
        await _unitOfWork.SaveChangesAsync(ct);
        
        return Result<bool>.Success(true);
    }
}