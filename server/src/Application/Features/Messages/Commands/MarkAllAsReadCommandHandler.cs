using MediatR;
using Application.Interfaces;

namespace Application.Features.Messages.Commands;

public class MarkAllAsReadCommandHandler : IRequestHandler<MarkAllAsReadCommand, int>
{
    private readonly IMessageRepository _repository;
    private readonly IUnitOfWork _unitOfWork;

    public MarkAllAsReadCommandHandler(IMessageRepository repository, IUnitOfWork unitOfWork)
    {
        _repository = repository;
        _unitOfWork = unitOfWork;
    }

    public async Task<int> Handle(MarkAllAsReadCommand request, CancellationToken ct)
    {
        var unread = await _repository.GetUnreadAsync(request.IsAdmin, request.UserId, ct);

        if (unread.Count == 0)
            return 0;

        foreach (var m in unread)
            m.MarkAsRead(request.IsAdmin);

        await _unitOfWork.SaveChangesAsync(ct);
        return unread.Count;
    }
}