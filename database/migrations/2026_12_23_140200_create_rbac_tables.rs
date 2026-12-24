use laravel::db::Transaction;

pub async fn migrate(tx: &mut Transaction<'_>) -> laravel::Result<()> {
    tx.schema()
        .create("permissions", |table| {
            table.id();
            table.string("name").unique();
            table.string("description").nullable();
            table.timestamps();
        })
        .await?;

    tx.schema()
        .create("role_user", |table| {
            table.id();
            table.foreign_id("role_id").constrained().cascade_on_delete();
            table.foreign_id("user_id").constrained().cascade_on_delete();
            table.unique(["role_id", "user_id"]);
            table.timestamps();
        })
        .await?;

    tx.schema()
        .create("permission_role", |table| {
            table.id();
            table
                .foreign_id("permission_id")
                .constrained()
                .cascade_on_delete();
            table.foreign_id("role_id").constrained().cascade_on_delete();
            table.unique(["permission_id", "role_id"]);
            table.timestamps();
        })
        .await
}
