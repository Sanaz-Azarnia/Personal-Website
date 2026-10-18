using MediatR;
using Application.Interfaces;
using Domain.Entities;
using Domain.Exceptions;
using Application.Features.UserDashboard.DTOs;

namespace Application.Features.UserDashboard.Queries;

public class GetUserProfileQueryHandler : IRequestHandler<GetUserProfileQuery, UserProfileDto>
{
    private readonly IRepository<User> _repository;

    public GetUserProfileQueryHandler(IRepository<User> repository)
    {
        _repository = repository;
    }

    public async Task<UserProfileDto> Handle(GetUserProfileQuery request, CancellationToken ct)
    {
        var user = await _repository.GetByIdAsync(request.UserId, ct)
            ?? throw new DomainException("User not found.");

        return new UserProfileDto(
            user.Id,
            user.FirstName,
            user.LastName,
            user.Email.Value,
            user.PhoneNumber.Value,
            user.IsEmailConfirmed,
            user.Role.ToString(),
            user.CreatedAt
        );
    }
}