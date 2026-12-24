use crate::models::User;

pub async fn user_can(user: &User, permission: &str) -> laravel::Result<bool> {
    Ok(user_permissions(user)
        .await?
        .iter()
        .any(|granted| granted == permission))
}

pub async fn user_permissions(user: &User) -> laravel::Result<Vec<String>> {
    let mut permissions = std::collections::BTreeSet::new();

    for role in user.roles().get().await? {
        for permission in role.permissions().get().await? {
            permissions.insert(permission.name);
        }
    }

    Ok(permissions.into_iter().collect())
}
