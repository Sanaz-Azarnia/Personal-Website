namespace Application.Features.Auth.DTOs;

public record RegisterResponseDto(
    Guid UserId,
    string Email,
    string Message
);