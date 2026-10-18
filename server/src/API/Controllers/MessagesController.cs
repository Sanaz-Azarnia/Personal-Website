using System.Security.Claims;
using Application.Common;
using Application.Features.Messages.Commands;
using Application.Features.Messages.Queries;
using Application.Features.Messages.DTOs;
using MediatR;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace API.Controllers;

[ApiController]
[Route("api/[controller]")]
[Authorize]
public class MessagesController : ControllerBase
{
    private readonly IMediator _mediator;

    public MessagesController(IMediator mediator)
    {
        _mediator = mediator;
    }

    private Guid CurrentUserId => Guid.Parse(User.FindFirstValue(ClaimTypes.NameIdentifier)!);
    private bool IsAdmin => User.IsInRole("Admin");

    [HttpPost]
    public async Task<IActionResult> SendMessage([FromBody] CreateMessageDto dto, CancellationToken ct)
    {
        Guid targetUserId = IsAdmin && dto.TargetUserId.HasValue
            ? dto.TargetUserId.Value
            : CurrentUserId;

        var command = new SendMessageCommand(
            targetUserId, 
            dto.Content, 
            IsAdmin,
            dto.ParentMessageId
        );
        
        var result = await _mediator.Send(command, ct);
        return Ok(result);
    }

    [HttpGet("my-messages")]
    public async Task<IActionResult> GetMyMessages(
        [FromQuery] int page = 1, 
        [FromQuery] int pageSize = 20,
        CancellationToken ct = default)
    {
        var query = new GetUserMessagesQuery(CurrentUserId, page, pageSize);
        var result = await _mediator.Send(query, ct);
        return Ok(result);
    }

    [HttpGet("admin/all")]
    [Authorize(Policy = "AdminOnly")]
    public async Task<IActionResult> GetAllMessagesForAdmin(
        [FromQuery] int page = 1,
        [FromQuery] int pageSize = 50,
        [FromQuery] bool? unreadOnly = null,
        CancellationToken ct = default)
    {
        var query = new GetAllMessagesForAdminQuery(page, pageSize, unreadOnly);
        var result = await _mediator.Send(query, ct);
        return Ok(result);
    }

    [HttpPatch("{id:guid}/read")]
    public async Task<IActionResult> MarkAsRead(Guid id, CancellationToken ct)
    {
        var command = new MarkAsReadCommand(id, CurrentUserId, IsAdmin);
        var success = await _mediator.Send(command, ct);

        if (!success)
            return NotFound("Message not found.");

        return NoContent();
    }

    [HttpPatch("read-all")]
    public async Task<IActionResult> MarkAllAsRead(CancellationToken ct)
    {
        Guid? userId = IsAdmin ? null : CurrentUserId;
        var updated = await _mediator.Send(new MarkAllAsReadCommand(userId, IsAdmin), ct);
        return Ok(new { updated });
    }

    [HttpGet("{id:guid}")]
    public async Task<IActionResult> GetById(Guid id, CancellationToken ct)
    {
        var query = new GetMessageByIdQuery(id, CurrentUserId, IsAdmin);
        var result = await _mediator.Send(query, ct);
        
        if (result == null)
            return NotFound();
            
        return Ok(result);
    }

    [HttpDelete("{id:guid}")]
    [Authorize(Policy = "AdminOnly")]
    public async Task<IActionResult> Delete(Guid id, CancellationToken ct)
    {
        var command = new DeleteMessageCommand(id);
        var success = await _mediator.Send(command, ct);
        
        if (!success)
            return NotFound();
            
        return NoContent();
    }
}