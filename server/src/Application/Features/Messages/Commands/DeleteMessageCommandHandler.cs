using MediatR;
using Domain.Entities;
using Application.Interfaces;

namespace Application.Features.Messages.Commands;


public class DeleteMessageCommandHandler : IRequestHandler<DeleteMessageCommand, bool>
{
    private readonly IMessageRepository _repository;
    private readonly IUnitOfWork _unitOfWork;

    public DeleteMessageCommandHandler(IMessageRepository repository, IUnitOfWork unitOfWork)
    {
        _repository = repository;
        _unitOfWork = unitOfWork;
    }

    public async Task<bool> Handle(DeleteMessageCommand request, CancellationToken ct)
    {
        var message = await _repository.GetByIdAsync(request.Id, ct);
        
        if (message == null)
            return false;

        _repository.Delete(message);
        await _unitOfWork.SaveChangesAsync(ct);
        
        return true;
    }
}