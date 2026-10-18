using MediatR;
using Domain.Entities;
using Application.Interfaces;
using Application.Features.Messages.DTOs;

namespace Application.Features.Messages.Commands;

public class SendMessageCommandHandler : IRequestHandler<SendMessageCommand, MessageDto>
{
    private readonly IMessageRepository _repository;
    private readonly IUnitOfWork _unitOfWork;

    public SendMessageCommandHandler(IMessageRepository repository, IUnitOfWork unitOfWork)
    {
        _repository = repository;
        _unitOfWork = unitOfWork;
    }

    public async Task<MessageDto> Handle(SendMessageCommand request, CancellationToken cancellationToken)
    {
        var message = Message.Create(
            request.UserId, 
            request.Content, 
            request.IsFromAdmin,
            request.ParentMessageId
        );

        await _repository.AddAsync(message, cancellationToken);
        await _unitOfWork.SaveChangesAsync(cancellationToken);

        return new MessageDto(
            message.Id,
            message.UserId,
            null, 
            null,
            message.ParentMessageId,
            message.Content,
            message.IsFromAdmin,
            message.IsReadByUser,
            message.IsReadByAdmin,
            message.CreatedAt
        );
    }
}