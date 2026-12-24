use laravel::db::Transaction;

pub async fn migrate(tx: &mut Transaction<'_>) -> laravel::Result<()> {
    tx.schema()
        .create("promotions", |table| {
            table.id();
            table.string("name");
            table.string("scope");
            table.string("amount_type");
            table.big_integer("amount");
            table.big_integer("min_spend").default(0);
            table.date("starts_at").nullable();
            table.date("ends_at").nullable();
            table.boolean("is_active").default(true);
            table.timestamps();
        })
        .await?;

    tx.schema()
        .create("promotion_products", |table| {
            table.id();
            table
                .foreign_id("promotion_id")
                .constrained()
                .cascade_on_delete();
            table
                .foreign_id("product_id")
                .constrained()
                .cascade_on_delete();
            table.unique(["promotion_id", "product_id"]);
        })
        .await?;

    tx.schema()
        .create("promotion_categories", |table| {
            table.id();
            table
                .foreign_id("promotion_id")
                .constrained()
                .cascade_on_delete();
            table
                .foreign_id("category_id")
                .constrained()
                .cascade_on_delete();
            table.unique(["promotion_id", "category_id"]);
        })
        .await
}
