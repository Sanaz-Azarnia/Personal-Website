namespace Application.Features.Admin.DTOs;

public record GetAdminSignatureDto(bool HasSignature, string? ObjectKey);