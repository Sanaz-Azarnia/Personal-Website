using Domain.Entities;
using Domain.Enums;

namespace Application.Interfaces;

public interface ICollaborationRequestRepository
{
    Task<CollaborationRequest?> GetByIdAsync(Guid id, CancellationToken ct = default);
    Task AddAsync(CollaborationRequest request, CancellationToken ct = default);
    
    Task<(IReadOnlyList<CollaborationRequest> Items, int Total)> GetPagedAsync(
        Guid? userId = null,
        CollaborationRequestStatus? statusFilter = null,
        int page = 1,
        int pageSize = 20,
        CancellationToken ct = default);
}