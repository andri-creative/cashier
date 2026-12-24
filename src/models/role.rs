use laravel::model::{BelongsToMany, model};
use laravel::time::Timestamp;

use crate::models::{Permission, User};

#[model]
pub struct Role {
    pub id: u64,
    pub name: String,
    pub description: Option<String>,
    pub created_at: Timestamp,
    pub updated_at: Timestamp,

    #[belongs_to_many(table = "role_user", foreign_join_key = "role_id", related_join_key = "user_id")]
    pub users: BelongsToMany<User>,

    #[belongs_to_many(
        table = "permission_role",
        foreign_join_key = "role_id",
        related_join_key = "permission_id"
    )]
    pub permissions: BelongsToMany<Permission>,
}
