using Application.Interfaces;
using Domain.Entities;
using Domain.Enums;
using Domain.ValueObjects;
using Infrastructure.Persistence;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.Configuration;
using Microsoft.Extensions.DependencyInjection;

namespace Infrastructure.Persistence.Seed;

public static class AdminSeeder
{
    public static async Task SeedAsync(IServiceProvider serviceProvider)
    {
        var configuration = serviceProvider.GetRequiredService<IConfiguration>();
        var dbContext = serviceProvider.GetRequiredService<AppDbContext>();
        var passwordHasher = serviceProvider.GetRequiredService<IPasswordHasher>();

        var adminEmail = configuration["ADMIN_EMAIL"];
        var adminPassword = configuration["ADMIN_PASSWORD"];
        var adminPhone = configuration["ADMIN_PHONE"];  
        if (string.IsNullOrWhiteSpace(adminEmail) || 
            string.IsNullOrWhiteSpace(adminPassword) ||
            string.IsNullOrWhiteSpace(adminPhone))
            return;

        var email = Email.Create(adminEmail);

        var existingAdmin = await dbContext.Users
            .FirstOrDefaultAsync(u => u.Email.Value == adminEmail);  

        if (existingAdmin != null)
            return;

         
        var adminUser = User.Register(
            firstName: "Admin",
            lastName: "Admin",
            email: adminEmail,
            passwordHash: passwordHasher.Hash(adminPassword),
            phoneNumber: adminPhone
        );

         
        adminUser.SetRole(UserRole.Admin);
        adminUser.ConfirmEmail();

        dbContext.Users.Add(adminUser);
        await dbContext.SaveChangesAsync();
    }
}