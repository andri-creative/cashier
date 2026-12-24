use laravel::auth::{Auth, Authenticated};
use laravel::hash::Password;
use laravel::inertia::{self, Page, props};
use laravel::model::update;
use laravel::prelude::*;
use serde::Serialize;

use crate::models::User;

#[derive(Serialize)]
struct ProfileView {
    name: String,
    email: String,
}

pub async fn show() -> Page {
    inertia::render("Settings", props! { laravelVersion => laravel::VERSION })
}

pub async fn profile(auth: Authenticated<User>) -> Page {
    let profile = ProfileView {
        name: auth.name.clone(),
        email: auth.email.clone(),
    };

    inertia::render("Settings/Profile", props! { profile })
}

pub async fn security() -> Page {
    inertia::render("Settings/Security", props! { laravelVersion => laravel::VERSION })
}

#[laravel::input]
#[validate(authenticated)]
pub struct UpdateProfile {
    #[validate(required, max_length(100))]
    name: String,
    #[transform(lowercase)]
    #[validate(required, email, max_length(255))]
    email: String,
}

pub async fn update_profile(auth: Authenticated<User>, Valid(form): Valid<UpdateProfile>) -> laravel::Result<Redirect> {
    let mut user = User::find_or_fail(auth.id).await?;

    if User::query()
        .filter(User::email.eq(&form.email))
        .get()
        .await?
        .iter()
        .any(|existing| existing.id != user.id)
    {
        laravel::validation::invalid!(email => "Email ini sudah digunakan oleh user lain.");
    }

    update!(user {
        name: form.name.trim().to_owned(),
        email: form.email,
    })
    .await?;

    Ok(Redirect::back())
}

#[laravel::input]
#[validate(authenticated)]
pub struct UpdatePassword {
    #[validate(required, current_password)]
    current_password: Password,
    #[validate(required, password, confirmed)]
    password: Password,
}

pub async fn update_password(auth: Auth<User>, Valid(form): Valid<UpdatePassword>) -> laravel::Result<Redirect> {
    auth.update_password(&form.password).await?;

    Ok(Redirect::back())
}
