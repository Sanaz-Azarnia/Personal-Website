using System.Security.Claims;
using Application.Common;
using Application.Features.Admin.Commands;
using Application.Features.Messages.Commands;
using Application.Features.Admin.DTOs;
using Application.Features.Admin.Queries;
using Application.Features.CollaborationRequests.DTOs;
using Application.Features.Contracts.DTOs;
using Application.Features.Messages.DTOs;
using MediatR;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace API.Controllers;

[ApiController]
[Route("api/admin")]
[Authorize(Policy = "AdminOnly")]
public class AdminDashboardController : ControllerBase
{
    private readonly IMediator _mediator;

    public AdminDashboardController(IMediator mediator)
    {
        _mediator = mediator;
    }

    private Guid CurrentUserId 
    {
    get 
    {
        var userId = User.FindFirstValue(ClaimTypes.NameIdentifier);
        if (string.IsNullOrEmpty(userId) || !Guid.TryParse(userId, out var id))
            throw new UnauthorizedAccessException("Invalid user identity.");
        return id;
    }
    }

    // ==================== USERS ====================

    [HttpGet("users")]
    public async Task<IActionResult> GetAllUsers(
        [FromQuery] int page = 1,
        [FromQuery] int pageSize = 50,
        [FromQuery] string? search = null,
        [FromQuery] bool? isActive = null,
        CancellationToken ct = default)
    {
        var query = new GetAllUsersQuery(page, pageSize, search, isActive);
        var result = await _mediator.Send(query, ct);
        return Ok(result);
    }

    [HttpGet("users/{userId:guid}")]
    public async Task<IActionResult> GetUserDetail(Guid userId, CancellationToken ct)
    {
        var query = new GetUserDetailQuery(userId);
        var result = await _mediator.Send(query, ct);
        return Ok(result);
    }

    [HttpGet("users/{userId:guid}/contracts")]
    public async Task<IActionResult> GetUserContracts(Guid userId, CancellationToken ct)
    {
        var query = new GetUserContractsQuery(userId);
        var result = await _mediator.Send(query, ct);
        return Ok(result);
    }

    [HttpGet("users/{userId:guid}/collaboration-requests")]
    public async Task<IActionResult> GetUserCollaborationRequests(Guid userId, CancellationToken ct)
    {
        var query = new GetUserCollaborationRequestsQuery(userId);
        var result = await _mediator.Send(query, ct);
        return Ok(result);
    }

    [HttpGet("users/{userId:guid}/messages")]
    public async Task<IActionResult> GetUserMessages(Guid userId, CancellationToken ct)
    {
        var query = new GetUserMessagesQuery(userId);
        var result = await _mediator.Send(query, ct);
        return Ok(result);
    }

    [HttpPost("users")]
    public async Task<IActionResult> CreateUser([FromBody] CreateUserByAdminDto dto, CancellationToken ct)
    {
        var command = new CreateUserByAdminCommand(
            dto.Email, dto.Password, dto.FullName, dto.Phone, dto.IsAdmin);
        var result = await _mediator.Send(command, ct);
        return Ok(result);
    }

    [HttpPut("users/{userId:guid}")]
    public async Task<IActionResult> UpdateUser(Guid userId, [FromBody] UpdateUserByAdminDto dto, CancellationToken ct)
    {
        var command = new UpdateUserByAdminCommand(userId, dto.FullName, dto.Phone, dto.IsActive);
        var result = await _mediator.Send(command, ct);
        return Ok(result);
    }

    [HttpDelete("users/{userId:guid}")]
    public async Task<IActionResult> DeleteUser(Guid userId, CancellationToken ct)
    {
        var command = new DeleteUserByAdminCommand(userId);
        var success = await _mediator.Send(command, ct);
        return success ? NoContent() : NotFound();
    }

    // ==================== CONTRACTS ====================

    [HttpGet("contracts")]
    public async Task<IActionResult> GetAllContracts(
        [FromQuery] int page = 1,
        [FromQuery] int pageSize = 50,
        [FromQuery] string? statusFilter = null,
        CancellationToken ct = default)
    {
        var query = new Application.Features.Contracts.Queries.GetAllContractsQuery(page, pageSize, statusFilter);
        var result = await _mediator.Send(query, ct);
        return Ok(result);
    }
     
    // ==================== COLLABORATION REQUESTS ====================

    [HttpGet("collaboration-requests")]
    public async Task<IActionResult> GetAllCollaborationRequests(
        [FromQuery] int page = 1,
        [FromQuery] int pageSize = 50,
        [FromQuery] string? statusFilter = null,
        CancellationToken ct = default)
    {
        var query = new Application.Features.CollaborationRequests.Queries.GetAllCollaborationRequestsQuery(page, pageSize, statusFilter);
        var result = await _mediator.Send(query, ct);
        return Ok(result);
    }

    // UpdateStatus از CollaborationRequestsController موجود است

    // ==================== MESSAGES ====================

    [HttpGet("messages")]
    public async Task<IActionResult> GetAllMessages(
        [FromQuery] int page = 1,
        [FromQuery] int pageSize = 50,
        [FromQuery] bool? unreadOnly = null,
        [FromQuery] Guid? userId = null,
        CancellationToken ct = default)
    {
        var query = new GetAllMessagesForAdminQuery(page, pageSize, unreadOnly, userId);
        var result = await _mediator.Send(query, ct);
        return Ok(result);
    }

    [HttpPost("messages/send")]
    public async Task<IActionResult> SendMessage([FromBody] AdminSendMessageDto dto, CancellationToken ct)
    {
        var command = new AdminSendMessageCommand(CurrentUserId, dto.UserId, dto.Content, dto.ParentMessageId);
        var result = await _mediator.Send(command, ct);
        return Ok(result);
    }

    [HttpPost("messages/reply")]
    public async Task<IActionResult> ReplyMessage([FromBody] AdminReplyMessageDto dto, CancellationToken ct)
    {
        var command = new AdminReplyMessageCommand(CurrentUserId, dto.OriginalMessageId, dto.Content);
        var result = await _mediator.Send(command, ct);
        return Ok(result);
    }

    [HttpDelete("messages/{messageId:guid}")]
    public async Task<IActionResult> DeleteMessage(Guid messageId, CancellationToken ct)
    {
        var command = new DeleteMessageByAdminCommand(messageId);
        var success = await _mediator.Send(command, ct);
        return success ? NoContent() : NotFound();
    }

    [HttpPatch("messages/{messageId:guid}/read")]
    public async Task<IActionResult> MarkMessageAsRead(Guid messageId, CancellationToken ct)
    {
       var command = new MarkAsReadCommand(messageId, CurrentUserId, true);  
       var success = await _mediator.Send(command, ct);
       return success ? NoContent() : NotFound();
    }
}
