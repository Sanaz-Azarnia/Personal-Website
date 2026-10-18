using MediatR;
using Application.Features.Admin.DTOs;

namespace Application.Features.Admin.Queries;

public record GetUserDetailQuery(Guid UserId) : IRequest<UserDetailDto>;
