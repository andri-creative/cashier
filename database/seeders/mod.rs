use laravel::db::seeder;

mod roles;
mod user;

pub use roles::roles;
pub use user::users;

#[seeder(default, without_events)]
pub async fn database() -> laravel::Result<()> {
    roles().await?;
    users().await?;

    Ok(())
}
