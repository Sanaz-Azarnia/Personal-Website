using MediatR;
using Domain.Entities;
using Domain.Exceptions;
using Application.Interfaces;
using Application.Features.Admin.DTOs;

namespace Application.Features.Admin.Commands;

public class UpdateUserByAdminCommandHandler : IRequestHandler<UpdateUserByAdminCommand, UserListItemDto>
{
    private readonly IUserRepository _userRepository;
    private readonly IUnitOfWork _unitOfWork;

    public UpdateUserByAdminCommandHandler(
        IUserRepository userRepository,
        IUnitOfWork unitOfWork)
    {
        _userRepository = userRepository;
        _unitOfWork = unitOfWork;
    }

    public async Task<UserListItemDto> Handle(UpdateUserByAdminCommand request, CancellationToken ct)
    {
        var user = await _userRepository.GetByIdAsync(request.UserId, ct)
            ?? throw new DomainException("User not found.");

        // نیاز به متد UpdateProfile یا Update در User
        user.UpdateProfile(
            request.FullName.Split(' ').FirstOrDefault() ?? request.FullName,
            request.FullName.Split(' ').Skip(1).FirstOrDefault() ?? string.Empty,
            request.Phone ?? string.Empty);

        // _userRepository.Update(user); // EF Core خودش track می‌کنه
        await _unitOfWork.SaveChangesAsync(ct);

        return new UserListItemDto(
            user.Id,
            user.Email.Value,
            $"{user.FirstName} {user.LastName}".Trim(),
            user.CreatedAt,
            request.IsActive
        );
    }
}