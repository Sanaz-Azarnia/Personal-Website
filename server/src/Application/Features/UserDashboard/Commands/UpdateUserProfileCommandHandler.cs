using MediatR;
using Microsoft.EntityFrameworkCore;
using Domain.Exceptions;
using Domain.Entities;
using Application.Interfaces;
using Application.Features.UserDashboard.DTOs;

namespace Application.Features.UserDashboard.Commands;

public class UpdateUserProfileCommandHandler : IRequestHandler<UpdateUserProfileCommand, UserProfileDto>
{
    private readonly IRepository<User> _repository;
    private readonly IUnitOfWork _unitOfWork;

    public UpdateUserProfileCommandHandler(IRepository<User> repository, IUnitOfWork unitOfWork)
    {
        _repository = repository;
        _unitOfWork = unitOfWork;
    }

    public async Task<UserProfileDto> Handle(UpdateUserProfileCommand request, CancellationToken ct)
    {
        var user = await _repository.GetByIdAsync(request.UserId, ct)
            ?? throw new DomainException("User not found.");

        user.UpdateProfile(request.FirstName, request.LastName, request.PhoneNumber);
        
        await _unitOfWork.SaveChangesAsync(ct);

        return new UserProfileDto(
            user.Id, user.FirstName, user.LastName, user.Email.Value,
            user.PhoneNumber.Value, user.IsEmailConfirmed, user.Role.ToString(), user.CreatedAt
        );
    }
}