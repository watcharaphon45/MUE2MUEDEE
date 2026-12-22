using System;
using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace Mue2MueDee.Infrastructure.Persistence.Migrations
{
    /// <inheritdoc />
    public partial class AddStorefrontVisitAnalytics : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.CreateTable(
                name: "storefront_visits",
                columns: table => new
                {
                    id = table.Column<Guid>(type: "uuid", nullable: false),
                    store_id = table.Column<Guid>(type: "uuid", nullable: false),
                    inventory_item_id = table.Column<Guid>(type: "uuid", nullable: true),
                    event_type = table.Column<int>(type: "integer", nullable: false),
                    visitor_hash = table.Column<string>(type: "character varying(64)", maxLength: 64, nullable: false),
                    referrer_source = table.Column<string>(type: "character varying(100)", maxLength: 100, nullable: true),
                    contact_channel = table.Column<string>(type: "character varying(50)", maxLength: 50, nullable: true),
                    visited_at = table.Column<DateTimeOffset>(type: "timestamp with time zone", nullable: false)
                },
                constraints: table =>
                {
                    table.PrimaryKey("pk_storefront_visits", x => x.id);
                    table.ForeignKey(
                        name: "fk_storefront_visits_inventory_items_inventory_item_id",
                        column: x => x.inventory_item_id,
                        principalTable: "inventory_items",
                        principalColumn: "id",
                        onDelete: ReferentialAction.SetNull);
                    table.ForeignKey(
                        name: "fk_storefront_visits_stores_store_id",
                        column: x => x.store_id,
                        principalTable: "stores",
                        principalColumn: "id",
                        onDelete: ReferentialAction.Cascade);
                });

            migrationBuilder.CreateIndex(
                name: "ix_storefront_visits_inventory_item_id",
                table: "storefront_visits",
                column: "inventory_item_id");

            migrationBuilder.CreateIndex(
                name: "ix_storefront_visits_store_id_event_type_visited_at",
                table: "storefront_visits",
                columns: new[] { "store_id", "event_type", "visited_at" });

            migrationBuilder.CreateIndex(
                name: "ix_storefront_visits_store_id_event_type_visitor_hash_visited_",
                table: "storefront_visits",
                columns: new[] { "store_id", "event_type", "visitor_hash", "visited_at" });

            migrationBuilder.CreateIndex(
                name: "ix_storefront_visits_store_id_inventory_item_id_event_type",
                table: "storefront_visits",
                columns: new[] { "store_id", "inventory_item_id", "event_type" });

            migrationBuilder.CreateIndex(
                name: "ix_storefront_visits_store_id_visited_at",
                table: "storefront_visits",
                columns: new[] { "store_id", "visited_at" });
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropTable(
                name: "storefront_visits");
        }
    }
}
