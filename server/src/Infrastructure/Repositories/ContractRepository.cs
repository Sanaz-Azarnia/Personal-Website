using Application.Interfaces;
using Domain.Entities;
using Domain.Enums;
using Infrastructure.Persistence;
using Microsoft.EntityFrameworkCore;

namespace Infrastructure.Repositories;

public class ContractRepository : IContractRepository
{
    private readonly AppDbContext _context;

    public ContractRepository(AppDbContext context)
    {
        _context = context;
    }

    public async Task<Contract?> GetByIdAsync(Guid id, CancellationToken ct = default)
    {
         
        return await _context.Contracts
            .Include(c => c.User)
            .FirstOrDefaultAsync(c => c.Id == id, ct);
    }

    public async Task AddAsync(Contract contract, CancellationToken ct = default)
    {
        await _context.Contracts.AddAsync(contract, ct);
    }

    public async Task<(IReadOnlyList<Contract> Items, int Total)> GetPagedAsync(
        Guid? userId = null,
        ContractStatus? statusFilter = null,
        int page = 1,
        int pageSize = 20,
        CancellationToken ct = default)
    {
        
        var query = _context.Contracts
            .Include(c => c.User)
            .AsQueryable();

        if (userId.HasValue)
            query = query.Where(c => c.UserId == userId.Value);

        if (statusFilter.HasValue)
            query = query.Where(c => c.Status == statusFilter.Value);

        var total = await query.CountAsync(ct);
        
        var items = await query
            .OrderByDescending(c => c.CreatedAt)
            .Skip((page - 1) * pageSize)
            .Take(pageSize)
            .ToListAsync(ct);

        return (items, total);
    }
}