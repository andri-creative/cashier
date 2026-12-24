use app::models::{Permission, Role, User};
use laravel::model::create;
use laravel::testing::prelude::*;

#[laravel::test]
async fn guests_cannot_update_password(app: Application) {
    app.put("/settings/security")
        .form([
            ("current_password", "password"),
            ("password", "newpassword123"),
            ("password_confirmation", "newpassword123"),
        ])
        .await
        .assert_redirect_to("/");
}

#[laravel::test]
async fn authenticated_user_can_update_own_password(app: Application) -> laravel::Result<()> {
    let role = create!(Role {
        name: "kasir",
        description: Some("Kasir".to_owned()),
        ..
    })
    .await?;
    let perm = Permission::first_or_create(
        Permission::name.eq("pos.access"),
        create!(Permission {
            name: "pos.access",
            description: Some("POS".to_owned()),
            ..
        }),
    )
    .await?;
    role.permissions().sync([&perm]).await?;

    let user = User::factory().create().await?;
    user.roles().sync([&role]).await?;

    // Wrong current password
    app.put("/settings/security")
        .from("/settings/security")
        .acting_as(&user)
        .form([
            ("current_password", "wrongpass"),
            ("password", "newpassword123"),
            ("password_confirmation", "newpassword123"),
        ])
        .await
        .assert_invalid(&["current_password"]);

    // Mismatched confirmation
    app.put("/settings/security")
        .from("/settings/security")
        .acting_as(&user)
        .form([
            ("current_password", "password"),
            ("password", "newpassword123"),
            ("password_confirmation", "different123"),
        ])
        .await
        .assert_invalid(&["password"]);

    // Valid password update
    app.put("/settings/security")
        .from("/settings/security")
        .acting_as(&user)
        .form([
            ("current_password", "password"),
            ("password", "newpassword123"),
            ("password_confirmation", "newpassword123"),
        ])
        .await
        .assert_redirect_back();

    // Can log in with the new password
    app.post("/login")
        .from("/")
        .form([("email", user.email.as_str()), ("password", "newpassword123")])
        .await
        .assert_redirect_to("/pos");

    Ok(())
}

#[laravel::test]
async fn guests_cannot_update_profile(app: Application) {
    app.put("/settings/profile")
        .form([("name", "Test"), ("email", "test@example.com")])
        .await
        .assert_redirect_to("/");
}

#[laravel::test]
async fn authenticated_user_can_view_and_update_own_profile(app: Application) -> laravel::Result<()> {
    let user = User::factory().create().await?;
    let other = User::factory().create().await?;

    app.get("/settings/profile")
        .acting_as(&user)
        .await
        .assert_ok()
        .assert_inertia()
        .component("Settings/Profile")
        .has("profile");

    // Duplicate email rejected
    app.put("/settings/profile")
        .from("/settings/profile")
        .acting_as(&user)
        .form([("name", "Baru"), ("email", other.email.as_str())])
        .await
        .assert_invalid(&["email"]);

    // Valid update
    app.put("/settings/profile")
        .from("/settings/profile")
        .acting_as(&user)
        .form([("name", "Nama Baru"), ("email", "NamaBaru@Toko.com")])
        .await
        .assert_redirect_back();

    let updated = User::find_or_fail(user.id).await?;
    assert_eq!(updated.name, "Nama Baru");
    assert_eq!(updated.email, "namabaru@toko.com");

    Ok(())
}
