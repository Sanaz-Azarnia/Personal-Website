using System.Security.Claims;
using Application.Features.CollaborationRequests.Commands;
using Application.Features.CollaborationRequests.DTOs;
using Application.Features.CollaborationRequests.Queries;
using MediatR;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace API.Controllers;

[ApiController]
[Route("api/collaboration-requests")]
[Authorize]
public class CollaborationRequestsController : ControllerBase
{
    private readonly IMediator _mediator;

    public CollaborationRequestsController(IMediator mediator)
    {
        _mediator = mediator;
    }

    private Guid CurrentUserId => Guid.Parse(User.FindFirstValue(ClaimTypes.NameIdentifier)!);
    private bool IsAdmin => User.IsInRole("Admin");

    [HttpPost]
    public async Task<IActionResult> Create([FromBody] CreateCollaborationRequestDto dto, CancellationToken ct)
    {
        var command = new CreateCollaborationRequestCommand(CurrentUserId, dto.WebType, dto.WebDetails);
        var result = await _mediator.Send(command, ct);
        return Ok(result);
    }

    [HttpGet("my-requests")]
    public async Task<IActionResult> GetMyRequests(
        [FromQuery] int page = 1,
        [FromQuery] int pageSize = 20,
        CancellationToken ct = default)
    {
        var query = new GetUserCollaborationRequestsQuery(CurrentUserId, page, pageSize);
        var result = await _mediator.Send(query, ct);
        return Ok(result);
    }

    [HttpGet("admin/all")]
    [Authorize(Policy = "AdminOnly")]
    public async Task<IActionResult> GetAllForAdmin(
        [FromQuery] int page = 1,
        [FromQuery] int pageSize = 50,
        [FromQuery] string? statusFilter = null,
        CancellationToken ct = default)
    {
        var query = new GetAllCollaborationRequestsQuery(page, pageSize, statusFilter);
        var result = await _mediator.Send(query, ct);
        return Ok(result);
    }

    [HttpPatch("{id:guid}/status")]
    [Authorize(Policy = "AdminOnly")]
    public async Task<IActionResult> UpdateStatus(
        Guid id,
        [FromBody] UpdateCollaborationRequestStatusDto dto,
        CancellationToken ct)
    {
        var command = new UpdateCollaborationRequestStatusCommand(id, dto.Status, dto.ContractId);
        var result = await _mediator.Send(command, ct);
        return Ok(result);
    }

    [HttpGet("{id:guid}")]
    public async Task<IActionResult> GetById(Guid id, CancellationToken ct)
    {
    var query = new GetCollaborationRequestByIdQuery(id, CurrentUserId, IsAdmin);
    var result = await _mediator.Send(query, ct);
    return result == null ? NotFound() : Ok(result);
    }

    [HttpDelete("{id:guid}")]
    [Authorize(Policy = "AdminOnly")]
    public async Task<IActionResult> Delete(Guid id, CancellationToken ct)
    {
    var command = new DeleteCollaborationRequestCommand(id);
    var success = await _mediator.Send(command, ct);
    return success ? NoContent() : NotFound();
    }
}
