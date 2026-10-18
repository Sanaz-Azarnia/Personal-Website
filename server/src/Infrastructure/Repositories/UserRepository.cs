using Application.Interfaces;
using Domain.Entities;
using Infrastructure.Persistence;
using Microsoft.EntityFrameworkCore;

namespace Infrastructure.Repositories;

public class UserRepository : Repository<User>, IUserRepository
{
    public UserRepository(AppDbContext context) : base(context) { }

    public async Task<User?> GetByEmailAsync(string email, CancellationToken ct = default)
    {
        return await _context.Users
            .FirstOrDefaultAsync(u => u.Email.Value == email, ct);
    }

    public async Task<bool> ExistsByEmailAsync(string email, CancellationToken ct = default)
    {
        return await _context.Users.AnyAsync(u => u.Email.Value == email, ct);
    }

    public async Task<User?> GetByRefreshTokenAsync(string refreshToken, CancellationToken ct = default)
    {
        return await _context.Users
            .FirstOrDefaultAsync(u =>
            u.RefreshToken == refreshToken ||
            (u.PreviousRefreshToken != null &&
             u.PreviousRefreshToken == refreshToken),
            ct);
    }

    public async Task<User?> GetByIdWithDetailsAsync(Guid id, CancellationToken ct = default)
    {
        return await _context.Users
            .Include(u => u.Contracts)
            .Include(u => u.CollaborationRequests)
            .Include(u => u.Messages)
            .FirstOrDefaultAsync(u => u.Id == id, ct);
    }

    public async Task<(IReadOnlyList<User> Items, int Total)> GetPagedAsync(
        string? searchTerm = null,
        bool? isActiveFilter = null,
        int page = 1,
        int pageSize = 50,
        CancellationToken ct = default)
    {
        var query = _context.Users.AsQueryable();

        if (!string.IsNullOrWhiteSpace(searchTerm))
        {
            var term = searchTerm.ToLower();
            query = query.Where(u =>
                u.Email.Value.ToLower().Contains(term) ||
                u.FirstName.ToLower().Contains(term) ||
                u.LastName.ToLower().Contains(term));
        }

        if (isActiveFilter.HasValue)
            query = query.Where(u => u.IsActive == isActiveFilter.Value);

        var total = await query.CountAsync(ct);

        var items = await query
            .OrderByDescending(u => u.CreatedAt)
            .Skip((page - 1) * pageSize)
            .Take(pageSize)
            .ToListAsync(ct);

        return (items, total);
    }
}