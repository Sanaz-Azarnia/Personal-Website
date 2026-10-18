using Application.Interfaces;
using Infrastructure.Persistence;
using Infrastructure.Repositories;
using Infrastructure.Services;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.Configuration;
using Microsoft.Extensions.DependencyInjection;
using Resend;

namespace Infrastructure;

public static class DependencyInjection
{
    public static IServiceCollection AddInfrastructure(
        this IServiceCollection services,
        IConfiguration configuration)
    {
        // Database
        services.AddDbContext<AppDbContext>(options =>
            options.UseNpgsql(
                configuration.GetConnectionString("DefaultConnection"),
                b => b.MigrationsAssembly("Infrastructure")
            )
        );

        // Repositories
        services.AddScoped<IUserRepository, UserRepository>();
        services.AddScoped<IUnitOfWork, UnitOfWork>();
        services.AddScoped(typeof(IRepository<>), typeof(Repository<>));
        services.AddScoped<IMessageRepository, MessageRepository>();
        services.AddScoped<IContractRepository, ContractRepository>();
        services.AddScoped<ICollaborationRequestRepository, CollaborationRequestRepository>();
        services.AddScoped<IEmailVerificationTokenRepository, EmailVerificationTokenRepository>();

        // Services
        services.AddScoped<IJwtService, JwtService>();
        services.AddScoped<IPasswordHasher, PasswordHasher>();

        // Local File Storage Service (جایگزین MinIO)
        var storageRoot = configuration["Storage:RootPath"] 
            ?? Path.Combine(Directory.GetCurrentDirectory(), "storage");
        
        services.AddScoped<IFileStorageService>(sp => 
            new LocalFileStorageService(storageRoot));

        // Email Service (Resend)
        services.AddResend(o =>
        {
            o.ApiToken = configuration["Resend:ApiKey"]
                ?? Environment.GetEnvironmentVariable("RESEND_API_KEY")
                ?? throw new InvalidOperationException("Resend API key is missing.");
        });
        
        services.AddScoped<IEmailService, ResendEmailService>();

        return services;
    }
}