using MediatR;
using Microsoft.AspNetCore.Mvc;
using Application.Features.Auth.Commands.Login;
using Application.Features.Auth.Commands.Register;
using Application.Features.Auth.Commands.VerifyEmail;
using Application.Features.Auth.Commands.ResendVerification;
using Application.Features.Auth.Commands.RefreshToken;
namespace API.Controllers;



[ApiController]
[Route("api/[controller]")]
public class AuthController : ControllerBase
{

    private readonly IMediator _mediator;

    public AuthController(IMediator mediator) => _mediator = mediator;

    [HttpPost("register")]
    public async Task<IActionResult> Register([FromBody] RegisterCommand command)
    {
        var result = await _mediator.Send(command);
        return result.IsSuccess 
            ? Ok(result.Value) 
            : BadRequest(new { error = result.Error });
    }
   
    [HttpPost("login")]
    public async Task<IActionResult> Login(LoginCommand command)
    {
        var result = await _mediator.Send(command);
        return result.IsSuccess ? Ok(result.Value) : Unauthorized(result.Error);
    }

    [HttpPost("refresh")]
    public async Task<IActionResult> Refresh([FromBody] RefreshTokenCommand request)
    {
        if (string.IsNullOrWhiteSpace(request?.RefreshToken))
            return BadRequest(new { error = "Refresh token is required." });

        var result = await _mediator.Send(new RefreshTokenCommand(request.RefreshToken));

        return result.IsSuccess 
            ? Ok(result.Value) 
            : Unauthorized(new { error = result.Error });
    }

    [HttpPost("verify-email")]
    public async Task<IActionResult> VerifyEmail([FromBody] VerifyEmailCommand command)
    {
        var result = await _mediator.Send(command);
        return result.IsSuccess 
            ? Ok(new { isSuccess = true, message = "Email verified successfully." }) 
            : BadRequest(new { error = result.Error });
    }

    [HttpPost("resend-verification")]
    public async Task<IActionResult> ResendVerification([FromBody] ResendVerificationCommand command)
    {
        var result = await _mediator.Send(command);
        return result.IsSuccess 
            ? Ok(new { isSuccess = true, message = "Verification code sent." }) 
            : BadRequest(new { error = result.Error });
    }

}