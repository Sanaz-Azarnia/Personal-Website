using Domain.Entities;
using Domain.Enums;

namespace Application.Interfaces;

public interface IContractRepository
{
    Task<Contract?> GetByIdAsync(Guid id, CancellationToken ct = default);
    Task AddAsync(Contract contract, CancellationToken ct = default);
    
    Task<(IReadOnlyList<Contract> Items, int Total)> GetPagedAsync(
        Guid? userId = null,
        ContractStatus? statusFilter = null,
        int page = 1,
        int pageSize = 20,
        CancellationToken ct = default);
}