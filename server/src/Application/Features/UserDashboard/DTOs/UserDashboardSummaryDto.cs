namespace Application.Features.UserDashboard.DTOs;

public record UserDashboardSummaryDto(
    int TotalContracts,
    int ActiveContracts,
    int TotalCollaborationRequests,
    int PendingCollaborationRequests,
    int UnreadMessages
);
