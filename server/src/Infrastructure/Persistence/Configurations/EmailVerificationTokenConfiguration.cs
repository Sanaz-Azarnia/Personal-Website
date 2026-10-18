using Domain.Entities;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;

namespace Infrastructure.Persistence.Configurations;

public class EmailVerificationTokenConfiguration : IEntityTypeConfiguration<EmailVerificationToken>
{
    public void Configure(EntityTypeBuilder<EmailVerificationToken> builder)
    {
        builder.ToTable("EmailVerificationTokens");

        builder.HasKey(t => t.Id);

        builder.Property(t => t.Token)
               .HasMaxLength(6)
               .IsRequired();

        builder.Property(t => t.ExpiresAt)
               .IsRequired();

        builder.Property(t => t.IsUsed)
               .IsRequired()
               .HasDefaultValue(false);

        builder.Property(t => t.CreatedAt)
               .IsRequired();

        builder.HasIndex(t => new { t.UserId, t.Token });
        builder.HasIndex(t => t.ExpiresAt);
    }
}