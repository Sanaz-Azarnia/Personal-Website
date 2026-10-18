using Application.Features.Auth.DTOs;
using Application.Common;
using Domain.Entities;
using Domain.Exceptions;
using Domain.ValueObjects;
using Application.Interfaces;
using MediatR;

namespace Application.Features.Auth.Commands.Register;

public class RegisterCommandHandler : IRequestHandler<RegisterCommand, Result<RegisterResponseDto>>
{
    private readonly IUserRepository _userRepository;
    private readonly IUnitOfWork _unitOfWork;
    private readonly IPasswordHasher _passwordHasher;
    private readonly IEmailService _emailService;
    private readonly IEmailVerificationTokenRepository _tokenRepository;

    public RegisterCommandHandler(
        IUserRepository userRepository,
        IUnitOfWork unitOfWork,
        IPasswordHasher passwordHasher,
        IEmailService emailService,
        IEmailVerificationTokenRepository tokenRepository)
    {
        _userRepository = userRepository;
        _unitOfWork = unitOfWork;
        _passwordHasher = passwordHasher;
        _emailService = emailService;
        _tokenRepository = tokenRepository;
    }

    public async Task<Result<RegisterResponseDto>> Handle(RegisterCommand request, CancellationToken ct)
    {
        var existingUser = await _userRepository.GetByEmailAsync(request.Email, ct);
        if (existingUser != null)
            return Result<RegisterResponseDto>.Failure("Email already registered.");

        var passwordHash = _passwordHasher.Hash(request.Password);
        
        var user = User.Register(
            request.FirstName,
            request.LastName,
            request.Email,
            passwordHash,
            request.PhoneNumber
        );

        var code = GenerateSixDigitCode();
        var verificationToken = EmailVerificationToken.Create(user.Id, code);

        try
        {
            await _emailService.SendVerificationEmailAsync(request.Email, code, request.FirstName);
        }
        catch
        {
            return Result<RegisterResponseDto>.Failure("Failed to send verification email. Please try again later.");
        }
         
        await _userRepository.AddAsync(user, ct);
        await _tokenRepository.AddAsync(verificationToken, ct);
        await _unitOfWork.SaveChangesAsync(ct);

        return Result<RegisterResponseDto>.Success(new RegisterResponseDto(
            user.Id,
            user.Email.Value,
            "Registration successful. Please check your email for verification code."
        ));
    }

    private static string GenerateSixDigitCode()
    {
        return Random.Shared.Next(100000, 999999).ToString();
    }
}