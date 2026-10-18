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
        var adminPhone = configuration["ADMIN_PHONE"]; // ← نیاز داری

        if (string.IsNullOrWhiteSpace(adminEmail) || 
            string.IsNullOrWhiteSpace(adminPassword) ||
            string.IsNullOrWhiteSpace(adminPhone))
            return;

        var email = Email.Create(adminEmail);

        var existingAdmin = await dbContext.Users
            .FirstOrDefaultAsync(u => u.Email.Value == adminEmail); // Email با Email مقایسه می‌شه

        if (existingAdmin != null)
            return;

        // ساخت User با متد Register (چون constructor private هست)
        var adminUser = User.Register(
            firstName: "Admin",
            lastName: "Admin",
            email: adminEmail,
            passwordHash: passwordHasher.Hash(adminPassword),
            phoneNumber: adminPhone
        );

        // تغییر Role و ConfirmEmail با متدهای دامنه
        adminUser.SetRole(UserRole.Admin);
        adminUser.ConfirmEmail();

        dbContext.Users.Add(adminUser);
        await dbContext.SaveChangesAsync();
    }
}