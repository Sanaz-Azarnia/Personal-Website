using Domain.Entities;

namespace Application.Interfaces;

public interface IEmailVerificationTokenRepository
{
    Task AddAsync(EmailVerificationToken token, CancellationToken ct = default);
    Task<EmailVerificationToken?> GetValidTokenAsync(Guid userId, string token, CancellationToken ct = default);
    Task<EmailVerificationToken?> GetLatestByUserIdAsync(Guid userId, CancellationToken ct = default);
}