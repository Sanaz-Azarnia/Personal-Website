 using MediatR;
using Domain.Exceptions;
using Application.Interfaces;
using Application.Features.Admin.DTOs;

namespace Application.Features.Admin.Queries;

public class GetUserDetailQueryHandler : IRequestHandler<GetUserDetailQuery, UserDetailDto>
{
    private readonly IUserRepository _userRepository;

    public GetUserDetailQueryHandler(IUserRepository userRepository)
    {
        _userRepository = userRepository;
    }

    public async Task<UserDetailDto> Handle(GetUserDetailQuery request, CancellationToken ct)
    {
        var user = await _userRepository.GetByIdWithDetailsAsync(request.UserId, ct)
            ?? throw new DomainException("User not found.");

        return new UserDetailDto(
            user.Id,
            user.Email.Value,
            $"{user.FirstName} {user.LastName}".Trim(),
            user.PhoneNumber?.Value,
            user.CreatedAt,
            user.IsActive,
            user.Contracts?.Count ?? 0,
            user.CollaborationRequests?.Count ?? 0,
            user.Messages?.Count ?? 0
        );
    }
}