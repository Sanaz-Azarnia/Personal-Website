using Application.Interfaces;
using Domain.Entities;
using Infrastructure.Persistence;
using Microsoft.EntityFrameworkCore;

namespace Infrastructure.Repositories;

public class EmailVerificationTokenRepository : IEmailVerificationTokenRepository
{
    private readonly AppDbContext _context;

    public EmailVerificationTokenRepository(AppDbContext context)
    {
        _context = context;
    }

    public async Task AddAsync(EmailVerificationToken token, CancellationToken ct = default)
    {
        await _context.EmailVerificationTokens.AddAsync(token, ct);
    }

    public async Task<EmailVerificationToken?> GetValidTokenAsync(Guid userId, string token, CancellationToken ct = default)
    {
        return await _context.EmailVerificationTokens
            .FirstOrDefaultAsync(t => 
                t.UserId == userId && 
                t.Token == token && 
                !t.IsUsed && 
                t.ExpiresAt > DateTime.UtcNow, ct);
    }

    public async Task<EmailVerificationToken?> GetLatestByUserIdAsync(Guid userId, CancellationToken ct = default)
    {
        return await _context.EmailVerificationTokens
            .Where(t => t.UserId == userId)
            .OrderByDescending(t => t.CreatedAt)
            .FirstOrDefaultAsync(ct);
    }
}