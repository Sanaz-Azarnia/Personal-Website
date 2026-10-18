using Domain.Entities;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;

namespace Infrastructure.Persistence.Configurations;

public class ContractConfiguration : IEntityTypeConfiguration<Contract>
{
    public void Configure(EntityTypeBuilder<Contract> builder)
    {
        builder.ToTable("Contracts");

        builder.HasKey(c => c.Id);

        builder.Property(c => c.Title)
               .HasMaxLength(500)
               .IsRequired();

        builder.Property(c => c.MinioObjectKey)
               .HasMaxLength(1000)
               .IsRequired(false);

        builder.Property(c => c.Status)
               .HasConversion<string>()
               .IsRequired();

        builder.Property(c => c.UserId).IsRequired();
        builder.Property(c => c.CreatedAt).IsRequired();

        builder.HasIndex(c => c.UserId);
        builder.HasIndex(c => c.Status);
        builder.HasIndex(c => new { c.Status, c.CreatedAt });

        
        builder.HasOne(c => c.User)
               .WithMany(u => u.Contracts)   
               .HasForeignKey(c => c.UserId)
               .OnDelete(DeleteBehavior.Cascade);
    }
}