using Application.Common;
using Application.Interfaces;
using Domain.Entities;
using MediatR;

namespace Application.Features.Auth.Commands.ResendVerification;

public class ResendVerificationCommandHandler : IRequestHandler<ResendVerificationCommand, Result<bool>>
{
    private readonly IUserRepository _userRepository;
    private readonly IEmailVerificationTokenRepository _tokenRepository;
    private readonly IEmailService _emailService;
    private readonly IUnitOfWork _unitOfWork;

    public ResendVerificationCommandHandler(
        IUserRepository userRepository,
        IEmailVerificationTokenRepository tokenRepository,
        IEmailService emailService,
        IUnitOfWork unitOfWork)
    {
        _userRepository = userRepository;
        _tokenRepository = tokenRepository;
        _emailService = emailService;
        _unitOfWork = unitOfWork;
    }

    public async Task<Result<bool>> Handle(ResendVerificationCommand request, CancellationToken ct)
    {
        var user = await _userRepository.GetByEmailAsync(request.Email, ct);
        if (user == null)
            return Result<bool>.Failure("User not found.");

        if (user.IsEmailConfirmed)
            return Result<bool>.Failure("Email is already confirmed.");

        var latestToken = await _tokenRepository.GetLatestByUserIdAsync(user.Id, ct);
        if (latestToken != null && latestToken.CreatedAt > DateTime.UtcNow.AddMinutes(-2))
            return Result<bool>.Failure("Please wait 2 minutes before requesting a new code.");

        var code = Random.Shared.Next(100000, 999999).ToString();
        var newToken = EmailVerificationToken.Create(user.Id, code);

        await _tokenRepository.AddAsync(newToken, ct);
        await _unitOfWork.SaveChangesAsync(ct);

        try
        {
            await _emailService.SendVerificationEmailAsync(request.Email, code, user.FirstName);
        }
        catch
        {
            return Result<bool>.Failure("Failed to send verification email. Please try again.");
        }

        return Result<bool>.Success(true);
    }
}