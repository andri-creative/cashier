use laravel::db::Transaction;

pub async fn migrate(tx: &mut Transaction<'_>) -> laravel::Result<()> {
    tx.schema()
        .create("sales", |table| {
            table.id();
            table.string("receipt_number").unique();
            table
                .foreign_id("user_id")
                .constrained()
                .restrict_on_delete();
            table.big_integer("subtotal");
            table.big_integer("discount_amount").default(0);
            table.big_integer("total");
            table.string("payment_method");
            table.big_integer("amount_received");
            table.big_integer("change_amount").default(0);
            table.string("status").default("completed");
            table.timestamp("sold_at");
            table.timestamps();

            table.index(["user_id", "sold_at"]);
        })
        .await?;

    tx.schema()
        .create("sale_items", |table| {
            table.id();
            table
                .foreign_id("sale_id")
                .constrained()
                .cascade_on_delete();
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
            table.string("product_name");
            table.string("variant_name").nullable();
            table.big_integer("unit_price");
            table.big_integer("quantity");
            table.big_integer("discount_amount").default(0);
            table.big_integer("line_total");
            table.timestamps();

            table.index(["product_id"]);
        })
        .await
}
