using Domain.Entities;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;

namespace Infrastructure.Persistence.Configurations;

public class MessageConfiguration : IEntityTypeConfiguration<Message>
{
    public void Configure(EntityTypeBuilder<Message> builder)
    {
        builder.ToTable("Messages");

        builder.HasKey(m => m.Id);

        builder.Property(m => m.Content)
               .HasMaxLength(2000)
               .IsRequired();

        builder.Property(m => m.UserId)
               .IsRequired();

        builder.Property(m => m.ParentMessageId);
        builder.HasIndex(m => m.ParentMessageId);

        builder.Property(m => m.CreatedAt)
               .IsRequired();

        builder.HasIndex(m => new { m.UserId, m.CreatedAt });
        builder.HasIndex(m => new { m.IsReadByAdmin, m.CreatedAt });
        builder.Property(m => m.IsReadByUser).IsRequired().HasDefaultValue(false);
        builder.Property(m => m.IsReadByAdmin).IsRequired().HasDefaultValue(false);
        builder.Property(m => m.IsFromAdmin).IsRequired();

         
        builder.HasOne(m => m.User)
               .WithMany(u => u.Messages)   
               .HasForeignKey(m => m.UserId)
               .OnDelete(DeleteBehavior.Cascade);
    }
}