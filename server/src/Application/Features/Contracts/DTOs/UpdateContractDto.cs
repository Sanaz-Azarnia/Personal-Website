namespace Application.Features.Contracts.DTOs;

public record UpdateContractStatusDto(
    string Status  // "SendForSignature", "Activate", "Complete", "Cancel"
);