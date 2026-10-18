namespace Application.Features.Contracts.DTOs;

public record ContractDto(
    Guid Id,
    Guid UserId,
    string Title,
    string Status,
    string MinioObjectKey,
    DateTime CreatedAt,
    DateTime? SignedAt,
    string? UserSubmittedPdfKey = null,       
    string? UserSignatureImageKey = null,
    string? UserFullName = null     
);


 