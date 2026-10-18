using MediatR;
using Domain.Entities;
using Application.Interfaces;
using Application.Features.Contracts.DTOs;

namespace Application.Features.Contracts.Queries;

public class GetContractByIdQueryHandler : IRequestHandler<GetContractByIdQuery, ContractDto?>
{
    private readonly IRepository<Contract> _repository;

    public GetContractByIdQueryHandler(IRepository<Contract> repository)
    {
        _repository = repository;
    }

    public async Task<ContractDto?> Handle(GetContractByIdQuery request, CancellationToken ct)
    {
        var contract = await _repository.GetByIdAsync(request.Id, ct);

        if (contract == null)
            return null;

        if (!request.IsAdmin && contract.UserId != request.CurrentUserId)
            return null;

        return new ContractDto(
            contract.Id,
            contract.UserId,
            contract.Title,
            contract.Status.ToString(),
            contract.MinioObjectKey,
            contract.CreatedAt,
            contract.SignedAt,
            contract.UserSubmittedPdfKey, 
            contract.UserSignatureImageKey,
            contract.User != null ? 
            $"{contract.User.FirstName} {contract.User.LastName}" : null
        );
    }
}