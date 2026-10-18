using Domain.Entities;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;

namespace Infrastructure.Persistence.Configurations;

public class CollaborationRequestConfiguration : IEntityTypeConfiguration<CollaborationRequest>
{
    public void Configure(EntityTypeBuilder<CollaborationRequest> builder)
    {
        builder.ToTable("CollaborationRequests");

        builder.HasKey(c => c.Id);

        builder.Property(c => c.WebType)
               .HasMaxLength(200)
               .IsRequired();

        builder.Property(c => c.WebDetails)
               .HasMaxLength(4000)
               .IsRequired();

        builder.Property(c => c.Status)
               .HasConversion<string>()
               .IsRequired();

        builder.Property(c => c.UserId).IsRequired();
        builder.Property(c => c.CreatedAt).IsRequired();

        builder.HasIndex(c => c.UserId);
        builder.HasIndex(c => c.Status);
        builder.HasIndex(c => new { c.Status, c.CreatedAt });

         
        builder.HasOne(c => c.User)
               .WithMany(u => u.CollaborationRequests)   
               .HasForeignKey(c => c.UserId)
               .OnDelete(DeleteBehavior.Cascade);
    }
}