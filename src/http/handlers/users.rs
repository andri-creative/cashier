use std::hash::{BuildHasher, RandomState};

use laravel::auth::Auth;
use laravel::inertia::{self, Page, props};
use laravel::model::{create, update};
use laravel::prelude::*;
use laravel::time::Timestamp;
use serde::Serialize;

use crate::models::{Role, User};

#[derive(Serialize)]
pub struct UserView {
    id: u64,
    name: String,
    email: String,
    role_id: Option<u64>,
    role_name: Option<String>,
    system_role: bool,
    deleted_at: Option<Timestamp>,
}

#[derive(Serialize)]
pub struct RoleOption {
    id: u64,
    name: String,
    system: bool,
}

#[derive(Serialize)]
struct TemporaryPassword {
    name: String,
    email: String,
    value: String,
}

#[laravel::input]
#[validate(authenticated)]
pub struct SaveUser {
    #[validate(required, max_length(100))]
    name: String,
    #[transform(lowercase)]
    #[validate(required, email, max_length(255))]
    email: String,
    role_id: Option<u64>,
}

pub async fn index() -> laravel::Result<Page> {
    let users = User::query().order_by(User::id).get().await?;
    let roles = Role::query().order_by(Role::id).get().await?;

    let mut user_views = Vec::with_capacity(users.len());
    for user in users {
        let user_roles = user.roles().get().await?;
        let primary_role = user_roles.first();
        user_views.push(UserView {
            id: user.id,
            name: user.name,
            email: user.email,
            role_id: primary_role.map(|role| role.id),
            role_name: primary_role.map(|role| role.name.clone()),
            system_role: user_roles.iter().any(|role| role.name == "admin"),
            deleted_at: user.deleted_at,
        });
    }

    let role_options = roles
        .into_iter()
        .map(|role| RoleOption {
            id: role.id,
            system: role.name == "admin",
            name: role.name,
        })
        .collect::<Vec<_>>();

    Ok(inertia::render(
        "Admin/Users/Index",
        props! { users => user_views, roles => role_options },
    ))
}

pub async fn store(Valid(input): Valid<SaveUser>) -> laravel::Result<Redirect> {
    ensure_unique_email(&input.email, None).await?;

    let Some(role_id) = input.role_id else {
        laravel::validation::invalid!(role_id => "Pilih role untuk user ini.");
    };
    let role = Role::find_or_fail(role_id).await?;
    laravel::abort_unless(role.name != "admin", 403)?;

    let temp_password = generate_temporary_password();
    let user = create!(User {
        name: input.name.trim().to_owned(),
        email: input.email,
        password: temp_password.as_str(),
        status: true,
        ..
    })
    .await?;

    user.roles().sync([&role]).await?;

    inertia::flash(
        "temporary_password",
        TemporaryPassword {
            name: user.name,
            email: user.email,
            value: temp_password,
        },
    )?;

    Ok(Redirect::back())
}

pub async fn update(mut user: User, Valid(input): Valid<SaveUser>) -> laravel::Result<Redirect> {
    ensure_unique_email(&input.email, Some(user.id)).await?;

    let is_admin = user.roles().query().filter(Role::name.eq("admin")).exists().await?;
    let next_role = if is_admin {
        None
    } else {
        let Some(role_id) = input.role_id else {
            laravel::validation::invalid!(role_id => "Pilih role untuk user ini.");
        };
        let role = Role::find_or_fail(role_id).await?;
        laravel::abort_unless(role.name != "admin", 403)?;
        Some(role)
    };

    update!(user {
        name: input.name.trim().to_owned(),
        email: input.email,
    })
    .await?;

    if let Some(role) = next_role {
        user.roles().sync([&role]).await?;
    }

    Ok(Redirect::back())
}

pub async fn reset_password(mut user: User) -> laravel::Result<Redirect> {
    if user.deleted_at.is_some() {
        laravel::validation::invalid!(user => "Pulihkan akun terlebih dahulu sebelum mereset password.");
    }

    let temp_password = generate_temporary_password();
    update!(user {
        password: temp_password.as_str(),
    })
    .await?;

    inertia::flash(
        "temporary_password",
        TemporaryPassword {
            name: user.name,
            email: user.email,
            value: temp_password,
        },
    )?;

    Ok(Redirect::back())
}

pub async fn destroy(mut user: User, auth: Auth<User>) -> laravel::Result<Redirect> {
    if user.roles().query().filter(Role::name.eq("admin")).exists().await? {
        laravel::validation::invalid!(user => "Akun dengan role Admin tidak dapat diarsipkan.");
    }

    if auth.id().await? == Some(user.id) {
        laravel::validation::invalid!(user => "Anda tidak dapat mengarsipkan akun Anda sendiri.");
    }

    update!(user {
        deleted_at: Some(laravel::now()),
        status: false,
    })
    .await?;

    Ok(Redirect::back())
}

pub async fn restore(mut user: User) -> laravel::Result<Redirect> {
    update!(user {
        deleted_at: None::<Timestamp>,
        status: true,
    })
    .await?;

    Ok(Redirect::back())
}

async fn ensure_unique_email(email: &str, except_id: Option<u64>) -> laravel::Result<()> {
    if User::query()
        .filter(User::email.eq(email))
        .get()
        .await?
        .iter()
        .any(|user| Some(user.id) != except_id)
    {
        laravel::validation::invalid!(email => "Email ini sudah digunakan oleh user lain.");
    }

    Ok(())
}

fn generate_temporary_password() -> String {
    let value = RandomState::new().hash_one(laravel::now().to_string()) % 1_000_000;
    format!("{value:06}")
}
