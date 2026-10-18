namespace Application.Features.Auth.Commands.RefreshToken;

public static class RefreshTokenPolicy
{

     public static readonly TimeSpan Lifetime   = TimeSpan.FromDays(8);
     public static readonly TimeSpan RotateAfter = TimeSpan.FromDays(7);
}