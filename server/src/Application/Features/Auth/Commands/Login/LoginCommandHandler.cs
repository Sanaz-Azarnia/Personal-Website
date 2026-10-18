using Application.Features.Auth.DTOs;
using Application.Features.Auth.Commands.RefreshToken;
using Application.Common;
using Application.Interfaces;
using MediatR;


namespace Application.Features.Auth.Commands.Login;

public class LoginCommandHandler : IRequestHandler<LoginCommand, Result<AuthResponseDto>>
{
    private readonly IUserRepository _userRepository;
    private readonly IJwtService _jwtService;
    private readonly IPasswordHasher _passwordHasher;
    private readonly IUnitOfWork _unitOfWork;

    public LoginCommandHandler(IUserRepository userRepository,
    IJwtService jwtService, IPasswordHasher passwordHasher, IUnitOfWork unitOfWork)
    {
        _userRepository = userRepository;
        _jwtService = jwtService;
        _passwordHasher = passwordHasher;
        _unitOfWork = unitOfWork;
    }

    public async Task<Result<AuthResponseDto>> Handle(LoginCommand request, CancellationToken ct)
    {
        var user = await _userRepository.GetByEmailAsync(request.Email , ct);
        if(user == null || !_passwordHasher.Verify(request.Password , user.PasswordHash))
           return Result<AuthResponseDto>.Failure("Invalid email or password.");
        
       var token = _jwtService.GenerateToken(user);
       var refreshToken = _jwtService.GenerateRefreshToken();

       user.SetRefreshToken(refreshToken, DateTime.UtcNow.Add(RefreshTokenPolicy.Lifetime));
       await _unitOfWork.SaveChangesAsync(ct);

        

        return Result<AuthResponseDto>.Success(new AuthResponseDto(
            user.Id,
            user.Email.Value,
            user.FirstName,
            user.LastName,
            user.Role.ToString(),
            token,
            refreshToken));
        
    }
}