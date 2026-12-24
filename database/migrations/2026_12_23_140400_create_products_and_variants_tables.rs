use laravel::db::Transaction;

pub async fn migrate(tx: &mut Transaction<'_>) -> laravel::Result<()> {
    tx.schema()
        .create("products", |table| {
            table.id();
            table
                .foreign_id("category_id")
                .constrained()
                .restrict_on_delete();
            table.string("name");
            table.string("sku").nullable().unique();
            table.big_integer("price");
            table.big_integer("stock").default(0);
            table.text("description").nullable();
            table.string("image").nullable();
            table.boolean("is_active").default(true);
            table.timestamp("deleted_at").nullable();
            table.timestamps();
        })
        .await?;

    tx.schema()
        .create("product_variants", |table| {
            table.id();
            table
                .foreign_id("product_id")
                .constrained()
                .cascade_on_delete();
            table.string("name");
            table.big_integer("price");
            table.big_integer("stock").default(0);
            table.boolean("is_active").default(true);
            table.timestamps();

            table.index(["product_id", "is_active"]);
        })
        .await
}
