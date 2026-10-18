using Application.Interfaces;
using Domain.Entities;
using Domain.Enums;
using Infrastructure.Persistence;
using Microsoft.EntityFrameworkCore;

namespace Infrastructure.Repositories;

public class CollaborationRequestRepository : ICollaborationRequestRepository
{
    private readonly AppDbContext _context;

    public CollaborationRequestRepository(AppDbContext context)
    {
        _context = context;
    }

    public async Task<CollaborationRequest?> GetByIdAsync(Guid id, CancellationToken ct = default)
    {
         
        return await _context.CollaborationRequests
            .Include(r => r.User)
            .FirstOrDefaultAsync(r => r.Id == id, ct);
    }

    public async Task AddAsync(CollaborationRequest request, CancellationToken ct = default)
    {
        await _context.CollaborationRequests.AddAsync(request, ct);
    }

    public async Task<(IReadOnlyList<CollaborationRequest> Items, int Total)> GetPagedAsync(
        Guid? userId = null,
        CollaborationRequestStatus? statusFilter = null,
        int page = 1,
        int pageSize = 20,
        CancellationToken ct = default)
    {
         
        var query = _context.CollaborationRequests
            .Include(r => r.User)
            .AsQueryable();

        if (userId.HasValue)
            query = query.Where(r => r.UserId == userId.Value);

        if (statusFilter.HasValue)
            query = query.Where(r => r.Status == statusFilter.Value);

        var total = await query.CountAsync(ct);
        
        var items = await query
            .OrderByDescending(r => r.CreatedAt)
            .Skip((page - 1) * pageSize)
            .Take(pageSize)
            .ToListAsync(ct);

        return (items, total);
    }
}