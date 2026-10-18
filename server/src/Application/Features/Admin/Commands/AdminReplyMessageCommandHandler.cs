using MediatR;
using Domain.Entities;
using Domain.Exceptions;
using Application.Interfaces;
using Application.Features.Messages.DTOs;

namespace Application.Features.Admin.Commands;

public class AdminReplyMessageCommandHandler : IRequestHandler<AdminReplyMessageCommand, MessageDto>
{
    private readonly IMessageRepository _repository;
    private readonly IUnitOfWork _unitOfWork;

    public AdminReplyMessageCommandHandler(IMessageRepository repository, IUnitOfWork unitOfWork)
    {
        _repository = repository;
        _unitOfWork = unitOfWork;
    }

    public async Task<MessageDto> Handle(AdminReplyMessageCommand request, CancellationToken ct)
    {
        var original = await _repository.GetByIdAsync(request.OriginalMessageId, ct)
            ?? throw new DomainException("Original message not found.");

        var reply = Message.Create(original.UserId, request.Content, true, original.Id);

        await _repository.AddAsync(reply, ct);
        await _unitOfWork.SaveChangesAsync(ct);

        return new MessageDto(
          reply.Id,
          reply.UserId,
          null,  // UserFullName
          null,  // UserEmail
          reply.ParentMessageId,
          reply.Content,
          reply.IsFromAdmin,
          reply.IsReadByUser,
          reply.IsReadByAdmin,
          reply.CreatedAt
         );
    }
}
