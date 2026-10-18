using MediatR;
using Application.Common;
using Application.Features.Admin.DTOs;

namespace Application.Features.Admin.Queries;

public record GetAllUsersQuery(
    int Page = 1,
    int PageSize = 50,
    string? SearchTerm = null,
    bool? IsActiveFilter = null
) : IRequest<PagedResult<UserListItemDto>>;
