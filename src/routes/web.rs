use laravel::auth::Authenticate;
use laravel::prelude::*;

use crate::http::handlers::{login, pos, roles, settings, users};
use crate::http::middleware::require_permission;

pub fn routes(route: &mut Router) {
    route.get("/", login::show);
    route.post("/login", login::store);
    route.post("/logout", login::destroy).middleware(Authenticate);

    route.middleware(Authenticate).group(|route| {
        route
            .get("/pos", pos::show)
            .middleware(require_permission("pos.access"));

        route
            .inertia("/admin", "Admin/Dashboard")
            .middleware(require_permission("dashboard.view"));
        route
            .inertia("/admin/products", "Admin/Products/Index")
            .middleware(require_permission("products.manage"));
        route
            .inertia("/admin/products/form", "Admin/Products/Form")
            .middleware(require_permission("products.manage"));
        route
            .inertia("/admin/categories", "Admin/Categories/Index")
            .middleware(require_permission("categories.manage"));
        route
            .get("/admin/users", users::index)
            .middleware(require_permission("users.manage"));
        route
            .post("/admin/users", users::store)
            .middleware(require_permission("users.manage"));
        route
            .put("/admin/users/{user}", users::update)
            .middleware(require_permission("users.manage"));
        route
            .post("/admin/users/{user}/reset-password", users::reset_password)
            .middleware(require_permission("users.manage"));
        route
            .delete("/admin/users/{user}", users::destroy)
            .middleware(require_permission("users.manage"));
        route
            .post("/admin/users/{user}/restore", users::restore)
            .middleware(require_permission("users.manage"));
        route
            .get("/admin/roles", roles::index)
            .middleware(require_permission("roles.manage"));
        route
            .get("/admin/roles/create", roles::create_form)
            .middleware(require_permission("roles.manage"));
        route
            .get("/admin/roles/{role}/edit", roles::edit_form)
            .middleware(require_permission("roles.manage"));
        route
            .post("/admin/roles", roles::store)
            .middleware(require_permission("roles.manage"));
        route
            .put("/admin/roles/{role}", roles::update)
            .middleware(require_permission("roles.manage"));
        route
            .put("/admin/roles/{role}/permissions", roles::update_permissions)
            .middleware(require_permission("roles.manage"));
        route
            .delete("/admin/roles/{role}", roles::destroy)
            .middleware(require_permission("roles.manage"));
        route
            .post("/admin/permissions", roles::store_permission)
            .middleware(require_permission("roles.manage"));
        route
            .put("/admin/users/{user}/role", roles::assign_user_role)
            .middleware(require_permission("roles.manage"));
        route
            .inertia("/admin/settings/store", "Admin/StoreSettings")
            .middleware(require_permission("settings.manage"));
        route
            .inertia("/admin/promotions", "Admin/Promotions/Index")
            .middleware(require_permission("promotions.manage"));
        route
            .inertia("/admin/promotions/form", "Admin/Promotions/Form")
            .middleware(require_permission("promotions.manage"));
        route
            .inertia("/admin/reports", "Admin/Reports/Index")
            .middleware(require_permission("reports.view"));
        route
            .inertia("/admin/reports/show", "Admin/Reports/Show")
            .middleware(require_permission("reports.view"));

        route.get("/settings", settings::show);
        route.get("/settings/profile", settings::profile);
        route.put("/settings/profile", settings::update_profile);
        route.get("/settings/security", settings::security);
        route.put("/settings/security", settings::update_password);
    });

    route.fallback(async || laravel::abort(404));
}
