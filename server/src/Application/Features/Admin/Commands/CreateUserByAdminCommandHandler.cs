using MediatR;
using Domain.Entities;
using Domain.Enums;
using Domain.Exceptions;
using Domain.ValueObjects;
using Application.Interfaces;
using Application.Features.Admin.DTOs;

namespace Application.Features.Admin.Commands;

public class CreateUserByAdminCommandHandler : IRequestHandler<CreateUserByAdminCommand, UserListItemDto>
{
    private readonly IUserRepository _userRepository;
    private readonly IUnitOfWork _unitOfWork;
    private readonly IPasswordHasher _passwordHasher;

    public CreateUserByAdminCommandHandler(
        IUserRepository userRepository,
        IUnitOfWork unitOfWork,
        IPasswordHasher passwordHasher)
    {
        _userRepository = userRepository;
        _unitOfWork = unitOfWork;
        _passwordHasher = passwordHasher;
    }

    public async Task<UserListItemDto> Handle(CreateUserByAdminCommand request, CancellationToken ct)
    {
        var exists = await _userRepository.ExistsByEmailAsync(request.Email, ct);
        if (exists)
            throw new DomainException("Email already exists.");

        var passwordHash = _passwordHasher.Hash(request.Password);
        
        var user = User.Register(
            request.FullName.Split(' ').FirstOrDefault() ?? request.FullName,
            request.FullName.Split(' ').Skip(1).FirstOrDefault() ?? string.Empty,
            request.Email,
            passwordHash,
            request.Phone ?? string.Empty
        );
     if (request.IsAdmin)
     {
    // نیاز به متد SetRole یا تغییر در Register
      user.SetRole(UserRole.Admin);
     }



        await _userRepository.AddAsync(user, ct);
        await _unitOfWork.SaveChangesAsync(ct);

        return new UserListItemDto(
            user.Id,
            user.Email.Value,
            $"{user.FirstName} {user.LastName}".Trim(),
            user.CreatedAt,
            true
        );
    }
}