namespace Application.Features.Contracts.DTOs;

public record CreateContractDto(
    Guid UserId,
    string Title
);