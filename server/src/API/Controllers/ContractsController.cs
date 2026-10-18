// Controllers/ContractsController
using System.Security.Claims;
using Application.Common;
using Application.Features.Contracts.Commands;
using Application.Features.Contracts.DTOs;
using Application.Features.Contracts.Queries;
using MediatR;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace API.Controllers;

[ApiController]
[Route("api/[controller]")]
[Authorize]
public class ContractsController : ControllerBase
{
    private readonly IMediator _mediator;

    public ContractsController(IMediator mediator)
    {
        _mediator = mediator;
    }

    private Guid CurrentUserId => Guid.Parse(User.FindFirstValue(ClaimTypes.NameIdentifier)!);
    private bool IsAdmin => User.IsInRole("Admin");

    [HttpPost]
    [Authorize(Policy = "AdminOnly")]
    public async Task<IActionResult> Create([FromBody] CreateContractDto dto, CancellationToken ct)
    {
        var command = new CreateContractCommand(dto.UserId, dto.Title);
        var result = await _mediator.Send(command, ct);
        return Ok(result);
    }

    [HttpPatch("{id:guid}/status")]
    [Authorize(Policy = "AdminOnly")]
    public async Task<IActionResult> UpdateStatus(Guid id, [FromBody] UpdateContractStatusDto dto, CancellationToken ct)
    {
        var command = new UpdateContractStatusCommand(id, dto.Status);
        var result = await _mediator.Send(command, ct);
        return Ok(result);
    }

    [HttpPost("{id:guid}/upload-signed")]
    public async Task<IActionResult> UploadSigned(Guid id, IFormFile signedFile, CancellationToken ct)
    {
        var command = new UploadSignedContractCommand(id, CurrentUserId, signedFile);
        var result = await _mediator.Send(command, ct);
        return Ok(result);
    }

    [HttpPost("{id:guid}/user-sign")]
    public async Task<IActionResult> SubmitUserSignature(
        Guid id,
        IFormFile pdfFile,
        IFormFile signatureImage,
        CancellationToken ct)
    {
        var command = new SubmitUserSignatureCommand(id, CurrentUserId, pdfFile, signatureImage);
        var result = await _mediator.Send(command, ct);
        return result.IsSuccess
            ? Ok(new { message = "Signature submitted for admin review" })
            : BadRequest(new { error = result.Error });
    }

     
    [HttpGet("{id:guid}/user-pdf")]
    public async Task<IActionResult> DownloadUserPdf(Guid id, CancellationToken ct)
    {
        var query = new GetUserContractFileQuery(id, "pdf", CurrentUserId, IsAdmin);
        var stream = await _mediator.Send(query, ct);
        return File(stream, "application/pdf", $"user-contract_{id}.pdf");
    }

     
    [HttpGet("{id:guid}/user-signature")]
    public async Task<IActionResult> DownloadUserSignature(Guid id, CancellationToken ct)
    {
        var query = new GetUserContractFileQuery(id, "signature", CurrentUserId, IsAdmin);
        var stream = await _mediator.Send(query, ct);
        return File(stream, "image/png", $"user-signature_{id}.png");
    }

    [HttpGet("my-contracts")]
    public async Task<IActionResult> GetMyContracts(
        [FromQuery] int page = 1,
        [FromQuery] int pageSize = 20,
        CancellationToken ct = default)
    {
        var query = new GetUserContractsQuery(CurrentUserId, page, pageSize);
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
        var query = new GetAllContractsQuery(page, pageSize, statusFilter);
        var result = await _mediator.Send(query, ct);
        return Ok(result);
    }

    [HttpGet("{id:guid}/download")]
    public async Task<IActionResult> Download(Guid id, CancellationToken ct)
    {
        var query = new GetContractFileQuery(id, CurrentUserId, IsAdmin);
        var stream = await _mediator.Send(query, ct);
        return File(stream, "application/pdf", $"contract_{id}.pdf");
    }

    [HttpGet("{id:guid}")]
    public async Task<IActionResult> GetById(Guid id, CancellationToken ct)
    {
        var query = new GetContractByIdQuery(id, CurrentUserId, IsAdmin);
        var result = await _mediator.Send(query, ct);

        if (result == null)
            return NotFound();

        return Ok(result);
    }

    [HttpDelete("{id:guid}")]
    [Authorize(Policy = "AdminOnly")]
    public async Task<IActionResult> Delete(Guid id, CancellationToken ct)
    {
        var command = new DeleteContractCommand(id);
        var success = await _mediator.Send(command, ct);

        if (!success)
            return NotFound();

        return NoContent();
    }

    [HttpPost("{id:guid}/attach")]
    [Authorize(Policy = "AdminOnly")]
    public async Task<IActionResult> AttachFile(Guid id, IFormFile file, CancellationToken ct)
    {
        var command = new AttachContractFileCommand(
            id,
            file.OpenReadStream(),
            file.FileName,
            file.ContentType
        );

        var result = await _mediator.Send(command, ct);
        return result.IsSuccess ? Ok(new { message = "File attached" }) : BadRequest(new { error = result.Error });
    }

    
}