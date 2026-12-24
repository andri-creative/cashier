use app::models::{Permission, Role, User};
use laravel::model::create;
use laravel::testing::prelude::*;

async fn create_role_with_permissions(name: &str, permission_names: &[&str]) -> laravel::Result<Role> {
    let role = create!(Role {
        name,
        description: Some(format!("Role {name}")),
        ..
    })
    .await?;

    let mut permissions = Vec::with_capacity(permission_names.len());
    for perm_name in permission_names {
        let perm = Permission::first_or_create(
            Permission::name.eq(*perm_name),
            create!(Permission {
                name: *perm_name,
                description: Some(format!("Permission {perm_name}")),
                ..
            }),
        )
        .await?;
        permissions.push(perm);
    }

    role.permissions().sync(permissions.iter().collect::<Vec<_>>()).await?;

    Ok(role)
}

async fn create_user_with_role(role: &Role) -> laravel::Result<User> {
    let user = User::factory().create().await?;
    user.roles().sync([role]).await?;
    Ok(user)
}

#[laravel::test]
async fn guests_are_redirected_from_role_management(app: Application) {
    app.get("/admin/roles").await.assert_redirect_to("/");
}

#[laravel::test]
async fn users_without_roles_manage_permission_cannot_access_role_endpoints(app: Application) -> laravel::Result<()> {
    let kasir_role = create_role_with_permissions("kasir", &["pos.access"]).await?;
    let kasir = create_user_with_role(&kasir_role).await?;
    let other_user = User::factory().create().await?;

    app.get("/admin/roles").acting_as(&kasir).await.assert_forbidden();

    app.post("/admin/roles")
        .acting_as(&kasir)
        .form([("name", "supervisor"), ("description", "Supervisor")])
        .await
        .assert_forbidden();

    app.put(format!("/admin/roles/{}/permissions", kasir_role.id))
        .acting_as(&kasir)
        .json(json!({ "permissions": ["pos.access"] }))
        .await
        .assert_forbidden();

    app.post("/admin/permissions")
        .acting_as(&kasir)
        .form([("name", "inventory.adjust"), ("description", "Adjust stock")])
        .await
        .assert_forbidden();

    app.put(format!("/admin/users/{}/role", other_user.id))
        .acting_as(&kasir)
        .json(json!({ "role_id": kasir_role.id }))
        .await
        .assert_forbidden();

    Ok(())
}

#[laravel::test]
async fn admin_can_view_roles_index_page(app: Application) -> laravel::Result<()> {
    let admin_role = create_role_with_permissions("admin", &["roles.manage", "pos.access"]).await?;
    let admin = create_user_with_role(&admin_role).await?;

    app.get("/admin/roles")
        .acting_as(&admin)
        .await
        .assert_ok()
        .assert_inertia()
        .component("Admin/Users/Roles/Index")
        .has("roles")
        .has("permissionGroups")
        .has("users");

    Ok(())
}

#[laravel::test]
async fn admin_can_create_update_and_delete_custom_roles(app: Application) -> laravel::Result<()> {
    let admin_role = create_role_with_permissions("admin", &["roles.manage"]).await?;
    let admin = create_user_with_role(&admin_role).await?;

    app.post("/admin/roles")
        .acting_as(&admin)
        .form([("name", "supervisor"), ("description", "Kepala shift")])
        .await
        .assert_redirect_to("/admin/roles");

    let supervisor = Role::query()
        .filter(Role::name.eq("supervisor"))
        .first_or_fail()
        .await?;
    assert_eq!(supervisor.description.as_deref(), Some("Kepala shift"));

    // Case-insensitive "admin" role creation is rejected.
    app.post("/admin/roles")
        .acting_as(&admin)
        .form([("name", "Admin"), ("description", "Duplicate admin")])
        .await
        .assert_unprocessable();

    // Update role
    app.put(format!("/admin/roles/{}", supervisor.id))
        .acting_as(&admin)
        .form([("name", "manager"), ("description", "Manager toko")])
        .await
        .assert_redirect_to("/admin/roles");

    let updated = Role::find_or_fail(supervisor.id).await?;
    assert_eq!(updated.name, "manager");

    // Delete unused role
    app.delete(format!("/admin/roles/{}", supervisor.id))
        .acting_as(&admin)
        .await
        .assert_redirect_to("/admin/roles");

    assert!(Role::find(supervisor.id).await?.is_none());

    // System admin role cannot be edited or deleted
    app.put(format!("/admin/roles/{}", admin_role.id))
        .acting_as(&admin)
        .form([("name", "superadmin"), ("description", "Nope")])
        .await
        .assert_forbidden();

    app.delete(format!("/admin/roles/{}", admin_role.id))
        .acting_as(&admin)
        .await
        .assert_forbidden();

    Ok(())
}

#[laravel::test]
async fn role_with_assigned_users_cannot_be_deleted(app: Application) -> laravel::Result<()> {
    let admin_role = create_role_with_permissions("admin", &["roles.manage"]).await?;
    let kasir_role = create_role_with_permissions("kasir", &["pos.access"]).await?;
    let admin = create_user_with_role(&admin_role).await?;
    let _kasir = create_user_with_role(&kasir_role).await?;

    app.delete(format!("/admin/roles/{}", kasir_role.id))
        .acting_as(&admin)
        .await
        .assert_invalid(&["role"]);

    assert!(Role::find(kasir_role.id).await?.is_some());

    Ok(())
}

#[laravel::test]
async fn admin_can_sync_role_permissions(app: Application) -> laravel::Result<()> {
    let admin_role = create_role_with_permissions("admin", &["roles.manage", "pos.access", "reports.view"]).await?;
    let kasir_role = create_role_with_permissions("kasir", &["pos.access"]).await?;
    let admin = create_user_with_role(&admin_role).await?;

    app.put(format!("/admin/roles/{}/permissions", kasir_role.id))
        .from("/admin/roles")
        .acting_as(&admin)
        .json(json!({ "permissions": ["pos.access", "reports.view"] }))
        .await
        .assert_redirect_back();

    let synced: Vec<String> = kasir_role
        .permissions()
        .get()
        .await?
        .into_iter()
        .map(|permission| permission.name)
        .collect();
    assert!(synced.contains(&"pos.access".to_owned()));
    assert!(synced.contains(&"reports.view".to_owned()));
    assert_eq!(synced.len(), 2);

    // Admin role permissions are immutable
    app.put(format!("/admin/roles/{}/permissions", admin_role.id))
        .acting_as(&admin)
        .json(json!({ "permissions": ["roles.manage"] }))
        .await
        .assert_forbidden();

    Ok(())
}

#[laravel::test]
async fn admin_can_create_custom_permission_and_assign_user_role(app: Application) -> laravel::Result<()> {
    let admin_role = create_role_with_permissions("admin", &["roles.manage"]).await?;
    let kasir_role = create_role_with_permissions("kasir", &["pos.access"]).await?;
    let staff_role = create_role_with_permissions("staff", &["products.view"]).await?;
    let admin = create_user_with_role(&admin_role).await?;
    let user = create_user_with_role(&kasir_role).await?;

    // Invalid permission code
    app.post("/admin/permissions")
        .acting_as(&admin)
        .form([("name", "invalidcode"), ("description", "Missing dot")])
        .await
        .assert_invalid(&["name"]);

    // Valid custom permission attaches to admin automatically
    app.post("/admin/permissions")
        .from("/admin/roles")
        .acting_as(&admin)
        .form([("name", "inventory.adjust"), ("description", "Menyesuaikan stok")])
        .await
        .assert_redirect_back();

    let admin_perms: Vec<String> = admin_role
        .permissions()
        .get()
        .await?
        .into_iter()
        .map(|permission| permission.name)
        .collect();
    assert!(admin_perms.contains(&"inventory.adjust".to_owned()));

    // Assign user role
    app.put(format!("/admin/users/{}/role", user.id))
        .from("/admin/roles")
        .acting_as(&admin)
        .json(json!({ "role_id": staff_role.id }))
        .await
        .assert_redirect_back();

    let assigned_roles = user.roles().get().await?;
    assert_eq!(assigned_roles.len(), 1);
    assert_eq!(assigned_roles[0].id, staff_role.id);

    // Cannot assign admin role
    app.put(format!("/admin/users/{}/role", user.id))
        .acting_as(&admin)
        .json(json!({ "role_id": admin_role.id }))
        .await
        .assert_forbidden();

    Ok(())
}
