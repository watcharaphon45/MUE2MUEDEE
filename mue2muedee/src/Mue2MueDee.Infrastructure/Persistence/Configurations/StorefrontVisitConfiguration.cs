using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;
using Mue2MueDee.Domain.Entities;

namespace Mue2MueDee.Infrastructure.Persistence.Configurations;

public class StorefrontVisitConfiguration : IEntityTypeConfiguration<StorefrontVisit>
{
    public void Configure(EntityTypeBuilder<StorefrontVisit> builder)
    {
        builder.HasKey(x => x.Id);

        builder.Property(x => x.VisitorHash)
            .IsRequired()
            .HasMaxLength(64);

        builder.Property(x => x.ReferrerSource)
            .HasMaxLength(100);

        builder.Property(x => x.ContactChannel)
            .HasMaxLength(50);

        builder.Property(x => x.VisitedAt)
            .IsRequired();

        builder.HasOne(x => x.Store)
            .WithMany()
            .HasForeignKey(x => x.StoreId)
            .OnDelete(DeleteBehavior.Cascade);

        builder.HasOne(x => x.InventoryItem)
            .WithMany()
            .HasForeignKey(x => x.InventoryItemId)
            .IsRequired(false)
            .OnDelete(DeleteBehavior.SetNull);

        builder.HasIndex(x => new { x.StoreId, x.VisitedAt });
        builder.HasIndex(x => new { x.StoreId, x.EventType, x.VisitedAt });
        builder.HasIndex(x => new { x.StoreId, x.EventType, x.VisitorHash, x.VisitedAt });
        builder.HasIndex(x => new { x.StoreId, x.InventoryItemId, x.EventType });
    }
}
