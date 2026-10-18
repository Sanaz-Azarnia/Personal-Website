using MediatR;
using Domain.Entities;
using Application.Interfaces;

namespace Application.Features.CollaborationRequests.Commands;

public class DeleteCollaborationRequestCommandHandler 
    : IRequestHandler<DeleteCollaborationRequestCommand, bool>
{
    private readonly IRepository<CollaborationRequest> _repository;
    private readonly IUnitOfWork _unitOfWork;

    public DeleteCollaborationRequestCommandHandler(
        IRepository<CollaborationRequest> repository, 
        IUnitOfWork unitOfWork)
    {
        _repository = repository;
        _unitOfWork = unitOfWork;
    }

    public async Task<bool> Handle(DeleteCollaborationRequestCommand request, CancellationToken ct)
    {
        var entity = await _repository.GetByIdAsync(request.Id, ct);
        
        if (entity == null)
            return false;

        _repository.Delete(entity);
        await _unitOfWork.SaveChangesAsync(ct);
        
        return true;
    }
}