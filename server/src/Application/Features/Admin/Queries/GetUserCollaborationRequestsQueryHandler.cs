 using MediatR;
using Domain.Exceptions;
using Application.Interfaces;
using Application.Features.Admin.DTOs;
using Application.Features.CollaborationRequests.DTOs;

namespace Application.Features.Admin.Queries;

public class GetUserCollaborationRequestsQueryHandler 
    : IRequestHandler<GetUserCollaborationRequestsQuery, UserCollaborationRequestsSummaryDto>
{
    private readonly IUserRepository _userRepository;
    private readonly ICollaborationRequestRepository _collaborationRequestRepository;

    public GetUserCollaborationRequestsQueryHandler(
        IUserRepository userRepository,
        ICollaborationRequestRepository collaborationRequestRepository)
    {
        _userRepository = userRepository;
        _collaborationRequestRepository = collaborationRequestRepository;
    }

    public async Task<UserCollaborationRequestsSummaryDto> Handle(
        GetUserCollaborationRequestsQuery request, CancellationToken ct)
    {
        var user = await _userRepository.GetByIdAsync(request.UserId, ct)
            ?? throw new DomainException("User not found.");

        var (items, _) = await _collaborationRequestRepository.GetPagedAsync(
            userId: request.UserId,
            page: 1,
            pageSize: 1000,  
            ct: ct);

        var requests = items.Select(r => new CollaborationRequestDto(
            r.Id, r.UserId, r.ContractId, r.WebType, r.WebDetails,
            r.Status.ToString(), r.CreatedAt,
            r.User != null ? $"{r.User.FirstName} {r.User.LastName}" : null
        )).ToList();

        return new UserCollaborationRequestsSummaryDto(
            user.Id, 
            $"{user.FirstName} {user.LastName}".Trim(), 
            requests);
    }
}