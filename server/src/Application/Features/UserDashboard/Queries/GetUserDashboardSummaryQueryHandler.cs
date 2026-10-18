using MediatR;
using Application.Interfaces;
using Domain.Entities;
using Domain.Enums;
using Application.Features.UserDashboard.DTOs;

namespace Application.Features.UserDashboard.Queries;

public class GetUserDashboardSummaryQueryHandler : IRequestHandler<GetUserDashboardSummaryQuery, UserDashboardSummaryDto>
{
    private readonly IRepository<Contract> _contractRepository;
    private readonly IRepository<CollaborationRequest> _collaborationRequestRepository;
    private readonly IRepository<Message> _messageRepository;

    public GetUserDashboardSummaryQueryHandler(
        IRepository<Contract> contractRepository,
        IRepository<CollaborationRequest> collaborationRequestRepository,
        IRepository<Message> messageRepository)
    {
        _contractRepository = contractRepository;
        _collaborationRequestRepository = collaborationRequestRepository;
        _messageRepository = messageRepository;
    }

    public async Task<UserDashboardSummaryDto> Handle(GetUserDashboardSummaryQuery request, CancellationToken ct)
    {
        var totalContracts = await _contractRepository.CountAsync(
            c => c.UserId == request.UserId, ct);

        var activeContracts = await _contractRepository.CountAsync(
            c => c.UserId == request.UserId && c.Status == ContractStatus.Active, ct);

        var totalRequests = await _collaborationRequestRepository.CountAsync(
            r => r.UserId == request.UserId, ct);

        var pendingRequests = await _collaborationRequestRepository.CountAsync(
            r => r.UserId == request.UserId && r.Status == CollaborationRequestStatus.Pending, ct);

        var unreadMessages = await _messageRepository.CountAsync(
            m => m.UserId == request.UserId && !m.IsFromAdmin && !m.IsReadByUser, ct);

        return new UserDashboardSummaryDto(
            totalContracts, activeContracts, totalRequests, pendingRequests, unreadMessages
        );
    }
}