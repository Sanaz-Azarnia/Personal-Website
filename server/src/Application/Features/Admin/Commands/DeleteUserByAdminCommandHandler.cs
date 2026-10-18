using MediatR;
using Domain.Exceptions;
using Application.Interfaces;

namespace Application.Features.Admin.Commands;

public class DeleteUserByAdminCommandHandler : IRequestHandler<DeleteUserByAdminCommand, bool>
{
    private readonly IUserRepository _userRepository;
    private readonly IUnitOfWork _unitOfWork;

    public DeleteUserByAdminCommandHandler(
        IUserRepository userRepository,
        IUnitOfWork unitOfWork)
    {
        _userRepository = userRepository;
        _unitOfWork = unitOfWork;
    }

    public async Task<bool> Handle(DeleteUserByAdminCommand request, CancellationToken ct)
    {
        var user = await _userRepository.GetByIdAsync(request.UserId, ct)
            ?? throw new DomainException("User not found.");

        _userRepository.Delete(user);
        await _unitOfWork.SaveChangesAsync(ct);
        
        return true;
    }
}