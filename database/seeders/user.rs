use laravel::db::seeder;
use laravel::model::create;

use crate::models::{Role, User};

#[seeder]
pub async fn users() -> laravel::Result<()> {
    let admin_role = Role::first_or_create(
        Role::name.eq("admin"),
        create!(Role {
            name: "admin",
            description: Some("Administrator bawaan"),
            ..
        }),
    )
    .await?;

    let cashier_role = Role::first_or_create(
        Role::name.eq("kasir"),
        create!(Role {
            name: "kasir",
            description: Some("Kasir bawaan"),
            ..
        }),
    )
    .await?;

    let admin = User::first_or_create(
        User::email.eq("admin@casir.com"),
        create!(User::factory() {
            name: "Admin",
            email: "admin@casir.com",
            password: "12345678",
        }),
    )
    .await?;

    admin.roles().sync([&admin_role]).await?;

    let cashier = User::first_or_create(
        User::email.eq("kasir@casir.com"),
        create!(User::factory() {
            name: "Kasir",
            email: "kasir@casir.com",
            password: "12345678",
        }),
    )
    .await?;

    cashier.roles().sync([&cashier_role]).await?;

    Ok(())
}
