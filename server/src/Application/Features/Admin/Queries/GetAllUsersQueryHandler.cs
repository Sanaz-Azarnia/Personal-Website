using MediatR;
using Application.Common;
using Application.Interfaces;
using Application.Features.Admin.DTOs;

namespace Application.Features.Admin.Queries;

public class GetAllUsersQueryHandler 
    : IRequestHandler<GetAllUsersQuery, PagedResult<UserListItemDto>>
{
    private readonly IUserRepository _userRepository;

    public GetAllUsersQueryHandler(IUserRepository userRepository)
    {
        _userRepository = userRepository;
    }

    public async Task<PagedResult<UserListItemDto>> Handle(
        GetAllUsersQuery request, CancellationToken ct)
    {
        var (items, total) = await _userRepository.GetPagedAsync(
            searchTerm: request.SearchTerm,
            isActiveFilter: request.IsActiveFilter,
            page: request.Page,
            pageSize: request.PageSize,
            ct: ct);

        var dtos = items.Select(u => new UserListItemDto(
            u.Id,
            u.Email.Value,
            $"{u.FirstName} {u.LastName}".Trim(),
            u.CreatedAt,
            u.IsActive
            )).ToList();
        return new PagedResult<UserListItemDto>(dtos, total, request.Page, request.PageSize);
    }
}