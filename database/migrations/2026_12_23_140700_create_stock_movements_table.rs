use laravel::db::Transaction;

pub async fn migrate(tx: &mut Transaction<'_>) -> laravel::Result<()> {
    tx.schema()
        .create("stock_movements", |table| {
            table.id();
            table
                .foreign_id("product_id")
                .nullable()
                .references("products")
                .null_on_delete();
            table
                .foreign_id("product_variant_id")
                .nullable()
                .references("product_variants")
                .null_on_delete();
            table
                .foreign_id("user_id")
                .nullable()
                .references("users")
                .null_on_delete();
            table.string("movement_type");
            table.big_integer("quantity");
            table.big_integer("stock_before");
            table.big_integer("stock_after");
            table.string("reason").nullable();
            table.timestamp("moved_at");
            table.timestamps();

            table.index(["product_id", "moved_at"]);
            table.index(["product_variant_id", "moved_at"]);
        })
        .await
}
