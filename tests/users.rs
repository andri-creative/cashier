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
async fn guests_and_unauthorized_users_cannot_access_user_management(app: Application) -> laravel::Result<()> {
    app.get("/admin/users").await.assert_redirect_to("/");

    let kasir_role = create_role_with_permissions("kasir", &["pos.access"]).await?;
    let kasir = create_user_with_role(&kasir_role).await?;

    app.get("/admin/users").acting_as(&kasir).await.assert_forbidden();

    app.post("/admin/users")
        .acting_as(&kasir)
        .json(json!({ "name": "Baru", "email": "baru@toko.com", "role_id": kasir_role.id }))
        .await
        .assert_forbidden();

    Ok(())
}

#[laravel::test]
async fn admin_can_view_create_and_update_users(app: Application) -> laravel::Result<()> {
    let admin_role = create_role_with_permissions("admin", &["users.manage"]).await?;
    let kasir_role = create_role_with_permissions("kasir", &["pos.access"]).await?;
    let supervisor_role = create_role_with_permissions("supervisor", &["pos.access"]).await?;
    let admin = create_user_with_role(&admin_role).await?;

    app.get("/admin/users")
        .acting_as(&admin)
        .await
        .assert_ok()
        .assert_inertia()
        .component("Admin/Users/Index")
        .has("users")
        .has("roles");

    // Create user
    app.post("/admin/users")
        .from("/admin/users")
        .acting_as(&admin)
        .json(json!({
            "name": "Budi Santoso",
            "email": "Budi@Toko.com",
            "role_id": kasir_role.id,
        }))
        .await
        .assert_redirect_back();

    let created = User::query()
        .filter(User::email.eq("budi@toko.com"))
        .first_or_fail()
        .await?;
    assert_eq!(created.name, "Budi Santoso");
    assert!(created.status);
    assert!(created.deleted_at.is_none());

    let created_roles = created.roles().get().await?;
    assert_eq!(created_roles.len(), 1);
    assert_eq!(created_roles[0].id, kasir_role.id);

    // Duplicate email rejected
    app.post("/admin/users")
        .from("/admin/users")
        .acting_as(&admin)
        .json(json!({
            "name": "Duplikat",
            "email": "budi@toko.com",
            "role_id": kasir_role.id,
        }))
        .await
        .assert_invalid(&["email"]);

    // Assigning admin role rejected
    app.post("/admin/users")
        .from("/admin/users")
        .acting_as(&admin)
        .json(json!({
            "name": "Fake Admin",
            "email": "fake@toko.com",
            "role_id": admin_role.id,
        }))
        .await
        .assert_forbidden();

    // Update user and change role
    app.put(format!("/admin/users/{}", created.id))
        .from("/admin/users")
        .acting_as(&admin)
        .json(json!({
            "name": "Budi Update",
            "email": "budi.update@toko.com",
            "role_id": supervisor_role.id,
        }))
        .await
        .assert_redirect_back();

    let updated = User::find_or_fail(created.id).await?;
    assert_eq!(updated.name, "Budi Update");
    assert_eq!(updated.email, "budi.update@toko.com");
    let updated_roles = updated.roles().get().await?;
    assert_eq!(updated_roles[0].id, supervisor_role.id);

    Ok(())
}

#[laravel::test]
async fn admin_can_reset_password_archive_and_restore_user(app: Application) -> laravel::Result<()> {
    let admin_role = create_role_with_permissions("admin", &["users.manage"]).await?;
    let kasir_role = create_role_with_permissions("kasir", &["pos.access"]).await?;
    let admin = create_user_with_role(&admin_role).await?;
    let staff = create_user_with_role(&kasir_role).await?;

    let old_hash = staff.password.clone();

    app.post(format!("/admin/users/{}/reset-password", staff.id))
        .from("/admin/users")
        .acting_as(&admin)
        .await
        .assert_redirect_back();

    let after_reset = User::find_or_fail(staff.id).await?;
    assert_ne!(after_reset.password.as_str(), old_hash.as_str());

    // Cannot archive admin
    app.delete(format!("/admin/users/{}", admin.id))
        .from("/admin/users")
        .acting_as(&admin)
        .await
        .assert_invalid(&["user"]);

    // Archive staff
    app.delete(format!("/admin/users/{}", staff.id))
        .from("/admin/users")
        .acting_as(&admin)
        .await
        .assert_redirect_back();

    let archived = User::find_or_fail(staff.id).await?;
    assert!(archived.deleted_at.is_some());
    assert!(!archived.status);

    // Archived user cannot log in
    app.post("/login")
        .from("/")
        .form([("email", archived.email.as_str()), ("password", "password")])
        .await
        .assert_invalid(&["email"]);

    // Restore staff
    app.post(format!("/admin/users/{}/restore", staff.id))
        .from("/admin/users?view=archived")
        .acting_as(&admin)
        .await
        .assert_redirect_back();

    let restored = User::find_or_fail(staff.id).await?;
    assert!(restored.deleted_at.is_none());
    assert!(restored.status);

    Ok(())
}
