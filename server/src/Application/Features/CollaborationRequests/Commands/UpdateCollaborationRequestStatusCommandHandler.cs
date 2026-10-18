using MediatR;
using Domain.Entities;
using Domain.Enums;
using Domain.Exceptions;
using Application.Interfaces;
using Application.Features.CollaborationRequests.DTOs;

namespace Application.Features.CollaborationRequests.Commands;

public class UpdateCollaborationRequestStatusCommandHandler : IRequestHandler<UpdateCollaborationRequestStatusCommand, CollaborationRequestDto>
{
    private readonly IRepository<CollaborationRequest> _repository;
    private readonly IUnitOfWork _unitOfWork;

    public UpdateCollaborationRequestStatusCommandHandler(IRepository<CollaborationRequest> repository, IUnitOfWork unitOfWork)
    {
        _repository = repository;
        _unitOfWork = unitOfWork;
    }

    public async Task<CollaborationRequestDto> Handle(UpdateCollaborationRequestStatusCommand request, CancellationToken ct)
    {
        var entity = await _repository.GetByIdAsync(request.RequestId, ct)
            ?? throw new DomainException("Collaboration request not found.");

        switch (request.Status)
        {
            case "InProgress":
                entity.MarkInProgress();
                break;
            case "Approved":
                if (request.ContractId == null)
                    throw new DomainException("ContractId is required for approval.");
                entity.Approve(request.ContractId.Value);
                break;
            case "Rejected":
                entity.Reject();
                break;
            default:
                throw new DomainException("Invalid status.");
        }

        _repository.Update(entity);
        await _unitOfWork.SaveChangesAsync(ct);

        return new CollaborationRequestDto(
            entity.Id, entity.UserId, entity.ContractId, entity.WebType, entity.WebDetails, 
            entity.Status.ToString(), entity.CreatedAt
        );
    }
}
