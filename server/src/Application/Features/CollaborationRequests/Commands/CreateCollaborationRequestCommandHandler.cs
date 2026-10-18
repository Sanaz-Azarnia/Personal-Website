using MediatR;
using Domain.Entities;
using Application.Interfaces;
using Application.Features.CollaborationRequests.DTOs;

namespace Application.Features.CollaborationRequests.Commands;

public class CreateCollaborationRequestCommandHandler : IRequestHandler<CreateCollaborationRequestCommand, CollaborationRequestDto>
{
    private readonly IRepository<CollaborationRequest> _repository;
    private readonly IUnitOfWork _unitOfWork;

    public CreateCollaborationRequestCommandHandler(IRepository<CollaborationRequest> repository, IUnitOfWork unitOfWork)
    {
        _repository = repository;
        _unitOfWork = unitOfWork;
    }

    public async Task<CollaborationRequestDto> Handle(CreateCollaborationRequestCommand request, CancellationToken ct)
    {
        var entity = CollaborationRequest.Create(request.UserId, request.WebType, request.WebDetails);

        await _repository.AddAsync(entity, ct);
        await _unitOfWork.SaveChangesAsync(ct);

        return ToDto(entity);
    }

    private static CollaborationRequestDto ToDto(CollaborationRequest c) => new(
        c.Id, c.UserId, c.ContractId, c.WebType, c.WebDetails, c.Status.ToString(), c.CreatedAt
    );
}
