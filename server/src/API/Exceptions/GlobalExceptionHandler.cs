using System.Net;
using System.Text.Json;
using Domain.Exceptions;
using FluentValidation;
using Microsoft.AspNetCore.Diagnostics;
using Microsoft.Extensions.Logging;

namespace API.Exceptions;

public class GlobalExceptionHandler : IExceptionHandler
{
    private readonly ILogger<GlobalExceptionHandler> _logger;

    public GlobalExceptionHandler(ILogger<GlobalExceptionHandler> logger)
    {
        _logger = logger;
    }

    public async ValueTask<bool> TryHandleAsync(
        HttpContext httpContext,
        Exception exception,
        CancellationToken cancellationToken)
    {
        _logger.LogError(exception, "Exception occurred: {Message}", exception.Message);

        HttpStatusCode statusCode;
        string message;
        List<ValidationError> errors;

        if (exception is ValidationException validationException)
        {
            statusCode = HttpStatusCode.BadRequest;
            message = "Validation failed";
            errors = validationException.Errors
                .Select(e => new ValidationError
                {
                    Property = e.PropertyName,
                    Message = e.ErrorMessage
                })
                .ToList();
        }
        else if (exception is DomainException domainException)
        {
            statusCode = HttpStatusCode.BadRequest;
            message = domainException.Message;
            errors = new List<ValidationError>();
        }
        else if (exception is UnauthorizedAccessException)
        {
            statusCode = HttpStatusCode.Unauthorized;
            message = "Unauthorized access";
            errors = new List<ValidationError>();
        }
        else
        {
            statusCode = HttpStatusCode.InternalServerError;
            message = "An unexpected error occurred. Please try again later.";
            errors = new List<ValidationError>();
        }

        httpContext.Response.StatusCode = (int)statusCode;
        httpContext.Response.ContentType = "application/json";

        var response = new ErrorResponse
        {
            Message = message,
            Errors = errors,
            Status = (int)statusCode
        };

        var jsonOptions = new JsonSerializerOptions
        {
            PropertyNamingPolicy = JsonNamingPolicy.CamelCase
        };

        var json = JsonSerializer.Serialize(response, jsonOptions);
        await httpContext.Response.WriteAsync(json, cancellationToken);

        return true;
    }
}

public class ErrorResponse
{
    public string Message { get; set; } = string.Empty;
    public List<ValidationError> Errors { get; set; } = new();
    public int Status { get; set; }
}

public class ValidationError
{
    public string Property { get; set; } = string.Empty;
    public string Message { get; set; } = string.Empty;
}