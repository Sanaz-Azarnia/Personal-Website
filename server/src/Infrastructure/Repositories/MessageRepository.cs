using Application.Interfaces;
using Domain.Entities;
using Infrastructure.Persistence;
using Microsoft.EntityFrameworkCore;

namespace Infrastructure.Repositories;

public class MessageRepository : IMessageRepository
{
    private readonly AppDbContext _context;

    public MessageRepository(AppDbContext context)
    {
        _context = context;
    }

    public async Task<Message?> GetByIdAsync(Guid id, CancellationToken ct = default)
    {
        return await _context.Messages
            .Include(m => m.User)
            .FirstOrDefaultAsync(m => m.Id == id, ct);
    }

    public async Task AddAsync(Message message, CancellationToken ct = default)
    {
        await _context.Messages.AddAsync(message, ct);
    }

    public void Delete(Message message)
    {
        _context.Messages.Remove(message);
    }

    public async Task<(IReadOnlyList<Message> Items, int Total)> GetPagedAsync(
        bool? unreadOnly = null,
        Guid? userIdFilter = null,
        int page = 1,
        int pageSize = 50,
        CancellationToken ct = default)
    {
        var query = _context.Messages
            .Include(m => m.User)
            .AsQueryable();

        if (unreadOnly.HasValue && unreadOnly.Value)
            query = query.Where(m => !m.IsReadByAdmin);

        if (userIdFilter.HasValue)
            query = query.Where(m => m.UserId == userIdFilter.Value);

        var total = await query.CountAsync(ct);
        
        var items = await query
            .OrderByDescending(m => m.CreatedAt)
            .Skip((page - 1) * pageSize)
            .Take(pageSize)
            .ToListAsync(ct);

        return (items, total);
    }

    public async Task<List<Message>> GetUnreadAsync(bool forAdmin, Guid? userId, CancellationToken ct = default)
    {
        var query = _context.Messages.AsQueryable();

        if (forAdmin)
        {
            query = query.Where(m => !m.IsFromAdmin && !m.IsReadByAdmin);
        }
        else
        {
            if (userId.HasValue)
                query = query.Where(m => m.UserId == userId.Value);
            query = query.Where(m => m.IsFromAdmin && !m.IsReadByUser);
        }

        return await query.ToListAsync(ct);
    }
}