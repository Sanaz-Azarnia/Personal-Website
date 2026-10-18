using MediatR;
using Domain.Entities;
using Application.Interfaces;
using Application.Features.Contracts.DTOs;

namespace Application.Features.Contracts.Commands;

public class CreateContractCommandHandler : IRequestHandler<CreateContractCommand,
ContractDto>
{
    private readonly IRepository<Contract> _repository;
    private readonly IUnitOfWork _unitOfWork;

    public CreateContractCommandHandler(IRepository<Contract> repository,
    IUnitOfWork unitOfWork)
   {
    _repository = repository;
    _unitOfWork = unitOfWork;

   }

   public async Task<ContractDto> Handle(CreateContractCommand request,
   CancellationToken ct = default)
   {
    var contract = Contract.Create(request.UserId, request.Title);

    await _repository.AddAsync(contract, ct);
    await _unitOfWork.SaveChangesAsync(ct);

    return new ContractDto(contract.Id, contract.UserId, contract.Title, 
    contract.Status.ToString(),contract.MinioObjectKey, 
    contract.CreatedAt, contract.SignedAt, contract.UserSubmittedPdfKey, 
    contract.UserSignatureImageKey);


   }
}