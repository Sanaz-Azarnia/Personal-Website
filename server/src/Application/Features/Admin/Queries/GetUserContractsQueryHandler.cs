using MediatR;
using Domain.Exceptions;
using Application.Interfaces;
using Application.Features.Admin.DTOs;
using Application.Features.Contracts.DTOs;

namespace Application.Features.Admin.Queries;

public class GetUserContractsQueryHandler 
    : IRequestHandler<GetUserContractsQuery, UserContractsSummaryDto>
{
    private readonly IUserRepository _userRepository;
    private readonly IContractRepository _contractRepository;

    public GetUserContractsQueryHandler(
        IUserRepository userRepository,
        IContractRepository contractRepository)
    {
        _userRepository = userRepository;
        _contractRepository = contractRepository;
    }

    public async Task<UserContractsSummaryDto> Handle(
        GetUserContractsQuery request, CancellationToken ct)
    {
        var user = await _userRepository.GetByIdAsync(request.UserId, ct)
            ?? throw new DomainException("User not found.");

        var (items, _) = await _contractRepository.GetPagedAsync(
            userId: request.UserId,
            page: 1,
            pageSize: 1000, // همه رو بگیر
            ct: ct);

        var contracts = items.Select(c => new ContractDto(
            c.Id, c.UserId, c.Title, c.Status.ToString(),
            c.MinioObjectKey, c.CreatedAt, c.SignedAt,c.UserSubmittedPdfKey, 
            c.UserSignatureImageKey,
            c.User != null ? $"{c.User.FirstName} {c.User.LastName}" : null
        )).ToList();

        return new UserContractsSummaryDto(
            user.Id, 
            $"{user.FirstName} {user.LastName}".Trim(), 
            contracts);
    }
}