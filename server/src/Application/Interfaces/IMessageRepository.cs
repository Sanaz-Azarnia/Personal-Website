using Domain.Entities;

namespace Application.Interfaces;

public interface IMessageRepository
{
    Task<Message?> GetByIdAsync(Guid id, CancellationToken ct = default);
    Task AddAsync(Message message, CancellationToken ct = default);
    void Delete(Message message);
    Task<(IReadOnlyList<Message> Items, int Total)> GetPagedAsync(
        bool? unreadOnly = null,
        Guid? userIdFilter = null,
        int page = 1,
        int pageSize = 50,
        CancellationToken ct = default);
    Task<List<Message>> GetUnreadAsync(bool forAdmin, Guid? userId, CancellationToken ct = default);
}