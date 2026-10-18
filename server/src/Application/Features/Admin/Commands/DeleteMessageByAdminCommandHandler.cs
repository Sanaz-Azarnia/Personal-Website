using MediatR;
using Domain.Entities;
using Domain.Exceptions;
using Application.Interfaces;

namespace Application.Features.Admin.Commands;

public class DeleteMessageByAdminCommandHandler : IRequestHandler<DeleteMessageByAdminCommand, bool>
{
    private readonly IMessageRepository _repository;
    private readonly IUnitOfWork _unitOfWork;

    public DeleteMessageByAdminCommandHandler(IMessageRepository repository, IUnitOfWork unitOfWork)
    {
        _repository = repository;
        _unitOfWork = unitOfWork;
    }

    public async Task<bool> Handle(DeleteMessageByAdminCommand request, CancellationToken ct)
    {
        var message = await _repository.GetByIdAsync(request.MessageId, ct)
            ?? throw new DomainException("Message not found.");

        _repository.Delete(message);
        await _unitOfWork.SaveChangesAsync(ct);
        return true;
    }
}
