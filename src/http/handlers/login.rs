use laravel::auth::Auth;
use laravel::hash::Password;
use laravel::inertia::{self, Page, props};
use laravel::prelude::*;

use crate::actions::permissions::user_can;
use crate::models::User;

#[laravel::auth::page(login)]
pub async fn show() -> Page {
    inertia::render("Login", props! { laravelVersion => laravel::VERSION })
}

#[laravel::input]
#[validate(anyone)]
pub struct Login {
    #[transform(lowercase)]
    #[validate(required, email)]
    email: String,
    #[validate(required)]
    password: Password,
    #[serde(default)]
    remember: bool,
}

pub async fn store(auth: Auth<User>, Valid(form): Valid<Login>) -> laravel::Result<Redirect> {
    let user = auth
        .attempt(&form.email, &form.password)
        .remember(form.remember)
        .throttle(laravel::rate_limit::Limit::per_minute(5))
        .await?;

    if user.deleted_at.is_some() || !user.status {
        auth.logout().await?;
        laravel::validation::invalid!(email => "Akun ini sedang dinonaktifkan.");
    }

    if user_can(&user, "dashboard.view").await? {
        return Ok(Redirect::to("/admin"));
    }

    if user_can(&user, "pos.access").await? {
        return Ok(Redirect::to("/pos"));
    }

    auth.logout().await?;
    laravel::validation::invalid!(email => "Akun ini belum memiliki akses ke aplikasi.");
}

pub async fn destroy(auth: Auth<User>, inertia: laravel::inertia::Inertia) -> laravel::Result<Redirect> {
    auth.logout().await?;
    inertia.clear_history();

    Ok(Redirect::to("/"))
}
