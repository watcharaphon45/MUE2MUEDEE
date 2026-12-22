using Mue2MueDee.Domain.Common;
using Mue2MueDee.Domain.Enums;

namespace Mue2MueDee.Domain.Entities;

public class StorefrontVisit : BaseEntity<Guid>, ITenantEntity
{
    public Guid StoreId { get; set; }
    public Guid? InventoryItemId { get; set; }
    public StorefrontEventType EventType { get; set; } = StorefrontEventType.StoreView;
    public string VisitorHash { get; set; } = string.Empty;
    public string? ReferrerSource { get; set; }
    public string? ContactChannel { get; set; }
    public DateTimeOffset VisitedAt { get; set; } = DateTimeOffset.UtcNow;

    public Store Store { get; set; } = null!;
    public InventoryItem? InventoryItem { get; set; }
}
