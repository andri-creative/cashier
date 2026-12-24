import type { ManagedRole, Permission } from './types';

const storageKey = 'cashier-managed-roles';

export const permissionGroups: { label: string; permissions: { id: Permission; label: string }[] }[] = [
    {
        label: 'Dashboard',
        permissions: [{ id: 'dashboard.view', label: 'Lihat halaman dashboard' }],
    },
    {
        label: 'POS',
        permissions: [{ id: 'pos.access', label: 'Akses halaman kasir' }],
    },
    {
        label: 'Produk',
        permissions: [
            { id: 'products.view', label: 'Lihat daftar produk' },
            { id: 'products.create', label: 'Tambah produk' },
            { id: 'products.update', label: 'Edit produk' },
            { id: 'products.delete', label: 'Arsipkan produk' },
        ],
    },
    {
        label: 'Kategori',
        permissions: [
            { id: 'categories.view', label: 'Lihat kategori' },
            { id: 'categories.create', label: 'Tambah kategori' },
            { id: 'categories.update', label: 'Edit kategori' },
            { id: 'categories.delete', label: 'Hapus kategori' },
        ],
    },
    {
        label: 'Diskon & promo',
        permissions: [
            { id: 'promotions.view', label: 'Lihat diskon & promo' },
            { id: 'promotions.create', label: 'Buat promo' },
            { id: 'promotions.update', label: 'Edit promo' },
            { id: 'promotions.delete', label: 'Hapus promo' },
        ],
    },
    {
        label: 'Laporan',
        permissions: [
            { id: 'reports.view', label: 'Lihat laporan' },
            { id: 'reports.export', label: 'Cetak laporan' },
        ],
    },
    {
        label: 'User',
        permissions: [
            { id: 'users.view', label: 'Lihat daftar user' },
            { id: 'users.create', label: 'Tambah user' },
            { id: 'users.update', label: 'Ubah user' },
        ],
    },
    {
        label: 'Role & izin',
        permissions: [
            { id: 'roles.view', label: 'Lihat matriks role' },
            { id: 'roles.manage', label: 'Buat dan ubah role' },
        ],
    },
    {
        label: 'Pengaturan',
        permissions: [
            { id: 'settings.view', label: 'Lihat pengaturan' },
            { id: 'settings.update', label: 'Ubah pengaturan' },
        ],
    },
];

const defaultRoles: ManagedRole[] = [
    {
        id: 'admin',
        name: 'Admin',
        description: 'Akses penuh ke seluruh fitur aplikasi.',
        permissions: '*',
        system: true,
    },
    {
        id: 'kasir',
        name: 'Kasir',
        description: 'Akses kasir dan ringkasan operasional.',
        permissions: ['pos.access', 'dashboard.view'],
        system: false,
    },
];

export function getRoles(): ManagedRole[] {
    if (typeof window === 'undefined') return defaultRoles;

    try {
        const storedRoles = window.localStorage.getItem(storageKey);
        const roles = storedRoles ? (JSON.parse(storedRoles) as ManagedRole[]) : defaultRoles;
        return [defaultRoles[0], ...roles.filter((role) => role.id !== 'admin')];
    } catch {
        return defaultRoles;
    }
}

export function saveRoles(roles: ManagedRole[]) {
    const adminRole = getRoles().find((role) => role.id === 'admin') ?? defaultRoles[0];
    window.localStorage.setItem(
        storageKey,
        JSON.stringify([adminRole, ...roles.filter((role) => role.id !== 'admin')]),
    );
}

export function can(roleId: string, permission: Permission, roles = getRoles()) {
    const role = roles.find((item) => item.id === roleId);
    return Boolean(role && (role.permissions === '*' || role.permissions.includes(permission)));
}
