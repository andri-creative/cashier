use laravel::db::Transaction;

pub async fn migrate(tx: &mut Transaction<'_>) -> laravel::Result<()> {
    tx.schema()
        .create("categories", |table| {
            table.id();
            table.string("code").unique();
            table.string("name");
            table.boolean("is_active").default(true);
            table.timestamps();
        })
        .await
}
