use laravel::model::{BelongsToMany, model};
use laravel::time::Timestamp;

use crate::models::Role;

#[model]
pub struct Permission {
    pub id: u64,
    pub name: String,
    pub description: Option<String>,
    pub created_at: Timestamp,
    pub updated_at: Timestamp,

    #[belongs_to_many(
        table = "permission_role",
        foreign_join_key = "permission_id",
        related_join_key = "role_id"
    )]
    pub roles: BelongsToMany<Role>,
}
