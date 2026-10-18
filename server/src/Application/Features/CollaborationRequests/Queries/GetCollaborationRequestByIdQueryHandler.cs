 using MediatR;
using Domain.Entities;
using Application.Interfaces;
using Application.Features.CollaborationRequests.DTOs;

namespace Application.Features.CollaborationRequests.Queries;

public class GetCollaborationRequestByIdQueryHandler 
    : IRequestHandler<GetCollaborationRequestByIdQuery, CollaborationRequestDto?>
{
    private readonly IRepository<CollaborationRequest> _repository;

    public GetCollaborationRequestByIdQueryHandler(IRepository<CollaborationRequest> repository)
    {
        _repository = repository;
    }

    public async Task<CollaborationRequestDto?> Handle(
        GetCollaborationRequestByIdQuery request, CancellationToken ct)
    {
        var entity = await _repository.GetByIdAsync(request.Id, ct);
        
        if (entity == null)
            return null;

        
        if (!request.IsAdmin && entity.UserId != request.CurrentUserId)
            return null;

        return new CollaborationRequestDto(
            entity.Id,
            entity.UserId,
            entity.ContractId,
            entity.WebType,
            entity.WebDetails,
            entity.Status.ToString(),
            entity.CreatedAt,
            entity.User != null ? $"{entity.User.FirstName} {entity.User.LastName}" : null
        );
    }
}