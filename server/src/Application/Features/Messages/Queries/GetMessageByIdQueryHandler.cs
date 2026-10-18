using MediatR;
using Application.Interfaces;
using Application.Features.Messages.DTOs;
using Application.Features.Messages.Extensions;

namespace Application.Features.Messages.Queries;

public class GetMessageByIdQueryHandler : IRequestHandler<GetMessageByIdQuery, MessageDto?>
{
    private readonly IMessageRepository _repository;

    public GetMessageByIdQueryHandler(IMessageRepository repository)
        => _repository = repository;

    public async Task<MessageDto?> Handle(GetMessageByIdQuery request, CancellationToken ct)
    {
        var message = await _repository.GetByIdAsync(request.Id, ct);
        
        if (message == null)
            return null;

        if (!request.IsAdmin && message.UserId != request.CurrentUserId)
            return null;

        return message.ToDto();
    }
}