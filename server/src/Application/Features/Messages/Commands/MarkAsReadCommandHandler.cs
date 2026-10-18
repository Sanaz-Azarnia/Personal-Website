using MediatR;
using Domain.Entities;
using Application.Interfaces;

namespace Application.Features.Messages.Commands;

public class MarkAsReadCommandHandler : IRequestHandler<MarkAsReadCommand, bool>
{
    private readonly IMessageRepository _repository;
    private readonly IUnitOfWork _unitOfWork;

    public MarkAsReadCommandHandler(IMessageRepository repository, IUnitOfWork unitOfWork)
    {
        _repository = repository;
        _unitOfWork = unitOfWork;
    }

    public async Task<bool> Handle(MarkAsReadCommand request, CancellationToken ct)
    {
        var message = await _repository.GetByIdAsync(request.MessageId, ct);
        if (message == null) return false;

        if (!request.IsAdmin && !message.IsOwnedBy(request.UserId))
            return false;

        message.MarkAsRead(request.IsAdmin);
        await _unitOfWork.SaveChangesAsync(ct);
        
        return true;
    }
}