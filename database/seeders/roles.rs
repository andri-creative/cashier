use laravel::db::seeder;
use laravel::model::create;

use crate::models::{Permission, Role};

#[seeder]
pub async fn roles() -> laravel::Result<()> {
    let admin = Role::first_or_create(
        Role::name.eq("admin"),
        create!(Role {
            name: "admin",
            description: Some("Administrator bawaan"),
            ..
        }),
    )
    .await?;

    let cashier = Role::first_or_create(
        Role::name.eq("kasir"),
        create!(Role {
            name: "kasir",
            description: Some("Kasir bawaan"),
            ..
        }),
    )
    .await?;

    let definitions = [
        ("dashboard.view", "Melihat dashboard"),
        ("pos.access", "Mengakses halaman kasir"),
        ("sales.create", "Mencatat transaksi penjualan"),
        ("sales.view", "Melihat riwayat transaksi"),
        ("products.view", "Melihat produk"),
        ("products.manage", "Mengelola produk dan varian"),
        ("categories.manage", "Mengelola kategori"),
        ("promotions.manage", "Mengelola diskon dan promo"),
        ("reports.view", "Melihat laporan"),
        ("users.manage", "Mengelola pengguna"),
        ("roles.manage", "Mengelola role dan permission"),
        ("stock.manage", "Mengelola stok dan penyesuaian"),
        ("settings.manage", "Mengelola pengaturan toko"),
    ];

    let mut permissions = Vec::with_capacity(definitions.len());

    for (name, description) in definitions {
        permissions.push(
            Permission::first_or_create(
                Permission::name.eq(name),
                create!(Permission {
                    name,
                    description: Some(description),
                    ..
                }),
            )
            .await?,
        );
    }

    let all_permissions = Permission::query().get().await?;
    let cashier_permissions = all_permissions
        .iter()
        .filter(|permission| {
            matches!(
                permission.name.as_str(),
                "pos.access" | "sales.create" | "products.view"
            )
        })
        .collect::<Vec<_>>();

    admin
        .permissions()
        .sync(all_permissions.iter().collect::<Vec<_>>())
        .await?;
    cashier.permissions().sync(cashier_permissions).await?;

    Ok(())
}
