use laravel::inertia::{self, Page, props};
use laravel::model::{create, update};
use laravel::prelude::*;
use serde::Serialize;

use crate::models::{Permission, Role, User};

#[derive(Serialize)]
pub struct RoleView {
    id: u64,
    name: String,
    description: Option<String>,
    permissions: Vec<String>,
    system: bool,
}

#[derive(Serialize)]
pub struct PermissionView {
    id: String,
    label: String,
}

#[derive(Serialize)]
pub struct PermissionGroup {
    label: String,
    permissions: Vec<PermissionView>,
}

#[derive(Serialize)]
pub struct UserRoleView {
    id: u64,
    name: String,
    email: String,
    role_id: Option<u64>,
    system_role: bool,
}

async fn role_view(role: Role) -> laravel::Result<RoleView> {
    let permissions = role
        .permissions()
        .get()
        .await?
        .into_iter()
        .map(|permission| permission.name)
        .collect();

    Ok(RoleView {
        id: role.id,
        name: role.name.clone(),
        description: role.description.clone(),
        permissions,
        system: role.name == "admin",
    })
}

pub async fn index() -> laravel::Result<Page> {
    let roles = Role::query().order_by(Role::id).get().await?;
    let permissions = Permission::query().order_by(Permission::id).get().await?;
    let users = User::query().order_by(User::id).get().await?;

    let mut views = Vec::with_capacity(roles.len());
    for role in roles {
        views.push(role_view(role).await?);
    }

    let mut user_views = Vec::with_capacity(users.len());
    for user in users {
        let user_roles = user.roles().get().await?;
        let role_id = user_roles.first().map(|role| role.id);
        user_views.push(UserRoleView {
            id: user.id,
            name: user.name,
            email: user.email,
            role_id,
            system_role: user_roles.iter().any(|role| role.name == "admin"),
        });
    }

    let mut groups: Vec<PermissionGroup> = Vec::new();
    for permission in permissions {
        let group = permission_group(&permission.name);
        let Some(view) = groups.iter_mut().find(|view| view.label == group) else {
            groups.push(PermissionGroup {
                label: group.to_owned(),
                permissions: Vec::new(),
            });
            let view = groups.last_mut().expect("group was just inserted");
            let id = permission.name;
            let label = permission.description.unwrap_or_else(|| id.clone());
            view.permissions.push(PermissionView { id, label });
            continue;
        };

        let id = permission.name;
        let label = permission.description.unwrap_or_else(|| id.clone());
        view.permissions.push(PermissionView { id, label });
    }

    Ok(inertia::render(
        "Admin/Users/Roles/Index",
        props! { roles => views, permissionGroups => groups, users => user_views },
    ))
}

pub async fn create_form() -> Page {
    inertia::render("Admin/Users/Roles/Form", props! { role => Option::<RoleView>::None })
}

pub async fn edit_form(role: Role) -> laravel::Result<Page> {
    let role = role_view(role).await?;
    Ok(inertia::render("Admin/Users/Roles/Form", props! { role }))
}

#[laravel::input]
#[validate(authenticated)]
pub struct SaveRole {
    #[validate(required, max_length(60))]
    name: String,
    #[validate(max_length(160))]
    description: Option<String>,
}

#[laravel::input]
#[validate(authenticated)]
pub struct SavePermissions {
    permissions: Vec<String>,
}

#[laravel::input]
#[validate(authenticated)]
pub struct SavePermission {
    #[transform(lowercase)]
    #[validate(required, max_length(100))]
    name: String,
    #[validate(required, max_length(160))]
    description: String,
}

#[laravel::input]
#[validate(authenticated)]
pub struct AssignRole {
    role_id: u64,
}

pub async fn store(Valid(input): Valid<SaveRole>) -> laravel::Result<Redirect> {
    ensure_unique_name(&input.name, None).await?;
    laravel::abort_unless(!input.name.trim().eq_ignore_ascii_case("admin"), 422)?;

    create!(Role {
        name: input.name,
        description: input.description,
        ..
    })
    .await?;

    Ok(Redirect::to("/admin/roles"))
}

pub async fn update(mut role: Role, Valid(input): Valid<SaveRole>) -> laravel::Result<Redirect> {
    ensure_editable(&role)?;
    ensure_unique_name(&input.name, Some(role.id)).await?;

    update!(role {
        name: input.name,
        description: input.description,
    })
    .await?;

    Ok(Redirect::to("/admin/roles"))
}

pub async fn update_permissions(role: Role, Valid(input): Valid<SavePermissions>) -> laravel::Result<Redirect> {
    ensure_editable(&role)?;

    let available = Permission::query().get().await?;
    let permission_count = input.permissions.len();
    let requested = input.permissions.into_iter().collect::<std::collections::HashSet<_>>();
    if requested.len() != permission_count {
        laravel::validation::invalid!(permissions => "Daftar izin tidak valid.");
    }

    let permissions = available
        .iter()
        .filter(|permission| requested.contains(&permission.name))
        .collect::<Vec<_>>();
    if permissions.len() != requested.len() {
        laravel::validation::invalid!(permissions => "Ada izin yang tidak tersedia.");
    }

    role.permissions().sync(permissions).await?;

    Ok(Redirect::back())
}

pub async fn destroy(role: Role) -> laravel::Result<Redirect> {
    ensure_editable(&role)?;
    if role.users().exists().await? {
        laravel::validation::invalid!(role => "Pindahkan pengguna dari role ini sebelum menghapusnya.");
    }

    role.delete().await?;

    Ok(Redirect::to("/admin/roles"))
}

pub async fn store_permission(Valid(input): Valid<SavePermission>) -> laravel::Result<Redirect> {
    if !input.name.contains('.')
        || !input
            .name
            .chars()
            .all(|character| character.is_ascii_lowercase() || character.is_ascii_digit() || "._-".contains(character))
    {
        laravel::validation::invalid!(name => "Gunakan kode izin seperti inventory.adjust.");
    }

    if Permission::query()
        .filter(Permission::name.eq(&input.name))
        .exists()
        .await?
    {
        laravel::validation::invalid!(name => "Kode izin sudah digunakan.");
    }

    let permission = create!(Permission {
        name: input.name,
        description: Some(input.description),
        ..
    })
    .await?;

    if let Some(admin) = Role::query().filter(Role::name.eq("admin")).first().await? {
        admin.permissions().attach(&permission).await?;
    }

    Ok(Redirect::back())
}

pub async fn assign_user_role(user: User, Valid(input): Valid<AssignRole>) -> laravel::Result<Redirect> {
    let role = Role::find_or_fail(input.role_id).await?;
    if user.roles().query().filter(Role::name.eq("admin")).exists().await? {
        return Ok(Redirect::back());
    }
    laravel::abort_unless(role.name != "admin", 403)?;

    user.roles().sync([&role]).await?;

    Ok(Redirect::back())
}

fn ensure_editable(role: &Role) -> laravel::Result<()> {
    laravel::abort_unless(role.name != "admin", 403)
}

async fn ensure_unique_name(name: &str, except_id: Option<u64>) -> laravel::Result<()> {
    if Role::query()
        .filter(Role::name.eq(name))
        .get()
        .await?
        .iter()
        .any(|role| Some(role.id) != except_id)
    {
        laravel::validation::invalid!(name => "Nama role sudah digunakan.");
    }

    Ok(())
}

fn permission_group(name: &str) -> &'static str {
    match name.split('.').next().unwrap_or_default() {
        "dashboard" => "Dashboard",
        "pos" => "POS",
        "sales" => "Penjualan",
        "products" => "Produk",
        "categories" => "Kategori",
        "promotions" => "Diskon & promo",
        "reports" => "Laporan",
        "users" => "User",
        "roles" => "Role & izin",
        "stock" => "Stok",
        "settings" => "Pengaturan",
        _ => "Izin lainnya",
    }
}
