using System.Security.Claims;
using Application.Common;
using Application.Features.CollaborationRequests.DTOs;
using Application.Features.CollaborationRequests.Commands;
using Application.Features.Messages.Commands;
using Application.Features.Contracts.DTOs;
using Application.Features.Messages.DTOs;
using Application.Features.UserDashboard.Commands;
using Application.Features.UserDashboard.DTOs;
using Application.Features.UserDashboard.Queries;
using MediatR;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace API.Controllers;

[ApiController]
[Route("api/user")]
[Authorize(Roles = "User")]
public class UserDashboardController : ControllerBase
{
    private readonly IMediator _mediator;

    public UserDashboardController(IMediator mediator)
    {
        _mediator = mediator;
    }

    private Guid CurrentUserId => Guid.Parse(User.FindFirstValue(ClaimTypes.NameIdentifier)!);

    // ==================== PROFILE ====================

    [HttpGet("profile")]
    public async Task<IActionResult> GetProfile(CancellationToken ct)
    {
        var query = new GetUserProfileQuery(CurrentUserId);
        var result = await _mediator.Send(query, ct);
        return Ok(result);
    }

    [HttpPut("profile")]
    public async Task<IActionResult> UpdateProfile([FromBody] UpdateUserProfileDto dto, CancellationToken ct)
    {
        var command = new UpdateUserProfileCommand(CurrentUserId, dto.FirstName, dto.LastName, dto.PhoneNumber);
        var result = await _mediator.Send(command, ct);
        return Ok(result);
    }

    // ==================== DASHBOARD SUMMARY ====================

    [HttpGet("summary")]
    public async Task<IActionResult> GetDashboardSummary(CancellationToken ct)
    {
        var query = new GetUserDashboardSummaryQuery(CurrentUserId);
        var result = await _mediator.Send(query, ct);
        return Ok(result);
    }

    // ==================== CONTRACTS ====================

    [HttpGet("contracts")]
    public async Task<IActionResult> GetMyContracts(
        [FromQuery] int page = 1,
        [FromQuery] int pageSize = 20,
        CancellationToken ct = default)
    {
        var query = new GetUserContractsQuery(CurrentUserId, page, pageSize);
        var result = await _mediator.Send(query, ct);
        return Ok(result);
    }

    [HttpGet("contracts/{id:guid}/download")]
    public async Task<IActionResult> DownloadContract(Guid id, CancellationToken ct)
    {
        var query = new Application.Features.Contracts.Queries.GetContractFileQuery(id, CurrentUserId, false);
        var stream = await _mediator.Send(query, ct);
        return File(stream, "application/pdf", $"contract_{id}.pdf");
    }

    // ==================== COLLABORATION REQUESTS ====================

    [HttpGet("collaboration-requests")]
    public async Task<IActionResult> GetMyCollaborationRequests(
        [FromQuery] int page = 1,
        [FromQuery] int pageSize = 20,
        CancellationToken ct = default)
    {
        var query = new GetUserCollaborationRequestsQuery(CurrentUserId, page, pageSize);
        var result = await _mediator.Send(query, ct);
        return Ok(result);
    }

    [HttpPost("collaboration-requests")]
    public async Task<IActionResult> CreateCollaborationRequest([FromBody] CreateCollaborationRequestDto dto, CancellationToken ct)
    {
        var command = new CreateCollaborationRequestCommand(CurrentUserId, dto.WebType, dto.WebDetails);
        var result = await _mediator.Send(command, ct);
        return Ok(result);
    }

    // ==================== MESSAGES ====================

    [HttpGet("messages")]
    public async Task<IActionResult> GetMyMessages(
        [FromQuery] int page = 1,
        [FromQuery] int pageSize = 20,
        CancellationToken ct = default)
    {
        var query = new GetUserMessagesQuery(CurrentUserId, page, pageSize);
        var result = await _mediator.Send(query, ct);
        return Ok(result);
    }

    [HttpPost("messages")]
    public async Task<IActionResult> SendMessage([FromBody] UserSendMessageDto dto, CancellationToken ct)
    {
        var command = new UserSendMessageCommand(CurrentUserId, dto.Content, dto.ParentMessageId);
        var result = await _mediator.Send(command, ct);
        return Ok(result);
    }

    [HttpPatch("messages/{id:guid}/read")]
    public async Task<IActionResult> MarkMessageAsRead(Guid id, CancellationToken ct)
    {
        var command = new MarkAsReadCommand(id, CurrentUserId, false);
        var success = await _mediator.Send(command, ct);
        return success ? NoContent() : NotFound();
    }
}
