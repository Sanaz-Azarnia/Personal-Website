using Application.Interfaces;
using Microsoft.Extensions.Configuration;
using Microsoft.Extensions.Logging;
using Resend;

namespace Infrastructure.Services;

public class ResendEmailService : IEmailService
{
    private readonly IResend _resend;
    private readonly string _fromEmail;
    private readonly string _fromName;
    private readonly ILogger<ResendEmailService> _logger;

    public ResendEmailService(
        IResend resend,
        IConfiguration configuration,
        ILogger<ResendEmailService> logger)
    {
        _resend = resend;
        _logger = logger;
        _fromEmail = configuration["Resend:FromEmail"]
            ?? throw new InvalidOperationException("Resend:FromEmail is missing in configuration.");
        _fromName = configuration["Resend:FromName"] ?? "Sanaz Azarnia";
    }

    public async Task SendVerificationEmailAsync(string toEmail, string code, string firstName)
    {
        var htmlBody = BuildVerificationEmailHtml(code, firstName);

        var message = new EmailMessage
        {
            
            From = $"{_fromName} <{_fromEmail}>",
            Subject = "Verify your email address",
            HtmlBody = htmlBody,
            TextBody = $"Hello {firstName},\n\nYour verification code is: {code}\n\nThis code will expire in 24 hours.\n\nIf you didn't request this, please ignore this email.\n\nThanks,\n{_fromName} Team"
        };

        message.To.Add(toEmail);

        try
        {
            await _resend.EmailSendAsync(message);
            _logger.LogInformation("Verification email sent successfully to {Email}", toEmail);
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Failed to send verification email to {Email}", toEmail);
            throw;
        }
    }

    private static string BuildVerificationEmailHtml(string code, string firstName)
    {
        return $@"<!DOCTYPE html>
<html lang=""en"">
<head>
    <meta charset=""UTF-8"">
    <meta name=""viewport"" content=""width=device-width, initial-scale=1.0"">
    <meta http-equiv=""X-UA-Compatible"" content=""IE=edge"">
    <title>Verify your email address</title>
</head>
<body style=""margin: 0; padding: 0; background-color: #f4f4f7; font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, 'Helvetica Neue', Arial, sans-serif;"">
    <table role=""presentation"" width=""100%"" cellpadding=""0"" cellspacing=""0"" style=""background-color: #f4f4f7; padding: 40px 0;"">
        <tr>
            <td align=""center"">
                
                <!-- Main Container -->
                <table role=""presentation"" width=""600"" cellpadding=""0"" cellspacing=""0"" style=""max-width: 600px; width: 100%;"">
                    
                    <!-- Header -->
                    <tr>
                        <td align=""center"" style=""background-color: #4f46e5; padding: 32px 24px; border-radius: 8px 8px 0 0;"">
                            <h1 style=""margin: 0; color: #ffffff; font-size: 24px; font-weight: 700; letter-spacing: -0.5px;"">
                                Sanaz Azarnia
                            </h1>
                        </td>
                    </tr>
                    
                    <!-- Body -->
                    <tr>
                        <td style=""background-color: #ffffff; padding: 48px 40px; border-left: 1px solid #e5e7eb; border-right: 1px solid #e5e7eb;"">
                            
                            <h2 style=""margin: 0 0 16px 0; color: #111827; font-size: 20px; font-weight: 600;"">
                                Hello {firstName},
                            </h2>
                            
                            <p style=""margin: 0 0 24px 0; color: #4b5563; font-size: 16px; line-height: 1.6;"">
                                Thank you for signing up. To complete your registration, please use the verification code below:
                            </p>
                            
                            <!-- Verification Code Box -->
                            <table role=""presentation"" width=""100%"" cellpadding=""0"" cellspacing=""0"" style=""margin: 32px 0;"">
                                <tr>
                                    <td align=""center"" style=""background-color: #f9fafb; border: 2px dashed #4f46e5; border-radius: 8px; padding: 28px 16px;"">
                                        <p style=""margin: 0 0 8px 0; color: #6b7280; font-size: 13px; text-transform: uppercase; letter-spacing: 1px;"">
                                            Your Verification Code
                                        </p>
                                        <p style=""margin: 0; color: #111827; font-size: 36px; font-weight: 700; letter-spacing: 8px; font-family: 'Courier New', Courier, monospace;"">
                                            {code}
                                        </p>
                                    </td>
                                </tr>
                            </table>
                            
                            <p style=""margin: 0 0 24px 0; color: #6b7280; font-size: 14px; line-height: 1.6; text-align: center;"">
                                This code will expire in <strong style=""color: #111827;"">60 seconds</strong>.
                            </p>
                            
                            <hr style=""border: none; border-top: 1px solid #e5e7eb; margin: 32px 0;"">
                            
                            <p style=""margin: 0; color: #9ca3af; font-size: 13px; line-height: 1.6;"">
                                If you did not request this verification code, you can safely ignore this email. Your account will remain unverified until you complete this step.
                            </p>
                            
                        </td>
                    </tr>
                    
                    <!-- Footer -->
                    <tr>
                        <td align=""center"" style=""background-color: #f9fafb; padding: 24px 40px; border-radius: 0 0 8px 8px; border: 1px solid #e5e7eb; border-top: none;"">
                            <p style=""margin: 0 0 8px 0; color: #6b7280; font-size: 13px;"">
                                Thanks,<br>
                                <strong>Sanaz Azarnia</strong>
                            </p>
                            <p style=""margin: 16px 0 0 0; color: #9ca3af; font-size: 12px;"">
                                &copy; Sanaz Azarnia. All rights reserved.
                            </p>
                        </td>
                    </tr>
                    
                </table>
                
            </td>
        </tr>
    </table>
</body>
</html>";
    }
}