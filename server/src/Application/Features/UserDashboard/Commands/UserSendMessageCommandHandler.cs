using MediatR;
using Domain.Entities;
using Application.Interfaces;
using Application.Features.Messages.DTOs;

namespace Application.Features.UserDashboard.Commands;

public class UserSendMessageCommandHandler : IRequestHandler<UserSendMessageCommand, MessageDto>
{
    private readonly IMessageRepository _repository;
    private readonly IUnitOfWork _unitOfWork;

    public UserSendMessageCommandHandler(IMessageRepository repository, IUnitOfWork unitOfWork)
    {
        _repository = repository;
        _unitOfWork = unitOfWork;
    }

    public async Task<MessageDto> Handle(UserSendMessageCommand request, CancellationToken ct)
    {
        var message = Message.Create(request.UserId, request.Content, false, request.ParentMessageId);

        await _repository.AddAsync(message, ct);
        await _unitOfWork.SaveChangesAsync(ct);

    return new MessageDto(
        message.Id,
        message.UserId,
        null,  // UserFullName
        null,  // UserEmail
        message.ParentMessageId,
        message.Content,
        message.IsFromAdmin,
        message.IsReadByUser,
        message.IsReadByAdmin,
        message.CreatedAt
    );
    }
}
