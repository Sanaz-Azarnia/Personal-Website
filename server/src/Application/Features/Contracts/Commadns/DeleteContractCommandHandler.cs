using MediatR;
using Domain.Entities;
using Application.Interfaces;

namespace Application.Features.Contracts.Commands;

public class DeleteContractCommandHandler : IRequestHandler<DeleteContractCommand, bool>
{
    private readonly IRepository<Contract> _repository;
    private readonly IUnitOfWork _unitOfWork;

    public DeleteContractCommandHandler(IRepository<Contract> repository, IUnitOfWork unitOfWork)
    {
        _repository = repository;
        _unitOfWork = unitOfWork;
    }

    public async Task<bool> Handle(DeleteContractCommand request, CancellationToken ct)
    {
        var contract = await _repository.GetByIdAsync(request.Id, ct);

        if (contract == null)
            return false;

        _repository.Delete(contract);
        await _unitOfWork.SaveChangesAsync(ct);

        return true;
    }
}