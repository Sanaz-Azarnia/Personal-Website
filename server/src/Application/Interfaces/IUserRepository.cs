using Domain.Entities;

namespace Application.Interfaces;

public interface IUserRepository : IRepository<User>
{
    Task<User?> GetByEmailAsync(string email, CancellationToken ct = default);
    Task<bool> ExistsByEmailAsync(string email, CancellationToken ct = default);
    Task<User?> GetByRefreshTokenAsync(string refreshToken, CancellationToken ct = default);
    
    Task<User?> GetByIdWithDetailsAsync(Guid id, CancellationToken ct = default);
    
    Task<(IReadOnlyList<User> Items, int Total)> GetPagedAsync(
        string? searchTerm = null,
        bool? isActiveFilter = null,
        int page = 1,
        int pageSize = 50,
        CancellationToken ct = default);
}