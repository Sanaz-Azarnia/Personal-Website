using MediatR;
using Domain.Entities;
using Domain.Exceptions;
using Application.Interfaces;
using Application.Features.Contracts.DTOs;

namespace Application.Features.Contracts.Commands;

public class UpdateContractStatusCommandHandler : IRequestHandler<UpdateContractStatusCommand, ContractDto>
{
    private readonly IRepository<Contract> _repository;
    private readonly IUnitOfWork _unitOfWork;

    public UpdateContractStatusCommandHandler(IRepository<Contract> repository, IUnitOfWork unitOfWork)
    {
        _repository = repository;
        _unitOfWork = unitOfWork;
    }

    public async Task<ContractDto> Handle(UpdateContractStatusCommand request,
    CancellationToken ct)
    {
         var contract = await _repository.GetByIdAsync(request.ContractId, ct)
         ?? throw new DomainException("Contract not found.");

         switch(request.Status)
         {
            case "SendForSignature" :
                contract.SendForSignature();
                break;
            case "Activate" :
                contract.Activate();
                break;
            case "Complete" :
                contract.Complete();
                break;
            case "Cancel" :
                contract.Cancel();
                break;
            default:
               throw new DomainException("Invalid status transition.");
         }

         _repository.Update(contract);
         await _unitOfWork.SaveChangesAsync(ct);

         return new ContractDto(
            contract.Id, contract.UserId, contract.Title, 
            contract.Status.ToString(),contract.MinioObjectKey, 
            contract.CreatedAt, contract.SignedAt,contract.UserSubmittedPdfKey,
            contract.UserSignatureImageKey

         );

    }

}