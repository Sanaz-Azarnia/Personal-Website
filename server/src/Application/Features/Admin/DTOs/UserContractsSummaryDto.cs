using Application.Features.Contracts.DTOs;

namespace Application.Features.Admin.DTOs;

public record UserContractsSummaryDto(
    Guid UserId,
    string UserFullName,
    List<ContractDto> Contracts
);
