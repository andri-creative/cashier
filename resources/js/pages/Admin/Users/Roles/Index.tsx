import { useEffect, useMemo, useState, type FormEvent } from 'react';
import { Head, Link, router, useForm, usePage } from '@inertiajs/react';
import { Check, KeyRound, Pencil, Plus, Save, ShieldCheck, Trash2, UserRound } from 'lucide-react';

import PageHeader from '@/features/admin/components/PageHeader';
import AdminLayout from '@/layouts/AdminLayout';
import type { RoleView } from './Form';

interface PermissionView {
    id: string;
    label: string;
}

interface PermissionGroup {
    label: string;
    permissions: PermissionView[];
}

interface UserRoleView {
    id: number;
    name: string;
    email: string;
    role_id: number | null;
    system_role: boolean;
}

interface Props {
    roles: RoleView[];
    permissionGroups: PermissionGroup[];
    users: UserRoleView[];
}

interface PageProps extends Record<string, unknown> {
    errors?: Record<string, string>;
}

const inputClassName =
    'h-10 w-full rounded-xl border border-[#eae3dd] bg-white px-3 text-sm text-[#30251f] outline-none transition placeholder:text-[#a89a8e] focus:border-orange-400 focus:ring-4 focus:ring-orange-100';

export default function RoleIndex({ roles, permissionGroups, users }: Props) {
    const { errors } = usePage<PageProps>().props;
    const [selectedRoleId, setSelectedRoleId] = useState<number>(() => roles[0]?.id ?? 0);
    const selectedRole = useMemo(
        () => roles.find((role) => role.id === selectedRoleId) ?? roles[0] ?? null,
        [roles, selectedRoleId],
    );

    const [selectedPermissions, setSelectedPermissions] = useState<string[]>(() => selectedRole?.permissions ?? []);
    const [savingPermissions, setSavingPermissions] = useState(false);
    const [assigningUserId, setAssigningUserId] = useState<number | null>(null);

    const permissionForm = useForm({
        name: '',
        description: '',
    });

    useEffect(() => {
        if (selectedRole) {
            setSelectedRoleId(selectedRole.id);
            setSelectedPermissions(selectedRole.permissions);
        }
    }, [selectedRole]);

    const assignableRoles = useMemo(() => roles.filter((role) => !role.system), [roles]);

    function togglePermission(permissionId: string) {
        if (!selectedRole || selectedRole.system) return;

        setSelectedPermissions((current) =>
            current.includes(permissionId)
                ? current.filter((item) => item !== permissionId)
                : [...current, permissionId],
        );
    }

    function toggleGroup(group: PermissionGroup) {
        if (!selectedRole || selectedRole.system) return;

        const groupIds = group.permissions.map((permission) => permission.id);
        const allSelected = groupIds.every((id) => selectedPermissions.includes(id));

        setSelectedPermissions((current) => {
            if (allSelected) {
                return current.filter((id) => !groupIds.includes(id));
            }
            const merged = new Set([...current, ...groupIds]);
            return Array.from(merged);
        });
    }

    function saveRolePermissions() {
        if (!selectedRole || selectedRole.system) return;

        setSavingPermissions(true);
        router.put(
            `/admin/roles/${selectedRole.id}/permissions`,
            { permissions: selectedPermissions },
            {
                preserveScroll: true,
                onFinish: () => setSavingPermissions(false),
            },
        );
    }

    function deleteRole(role: RoleView) {
        if (role.system) return;
        if (!window.confirm(`Hapus role "${role.name}"? Role yang masih dipakai user tidak dapat dihapus.`)) {
            return;
        }

        router.delete(`/admin/roles/${role.id}`, {
            preserveScroll: true,
        });
    }

    function createPermission(event: FormEvent<HTMLFormElement>) {
        event.preventDefault();
        permissionForm.post('/admin/permissions', {
            preserveScroll: true,
            onSuccess: () => permissionForm.reset(),
        });
    }

    function changeUserRole(user: UserRoleView, roleIdValue: string) {
        if (user.system_role || !roleIdValue) return;

        setAssigningUserId(user.id);
        router.put(
            `/admin/users/${user.id}/role`,
            { role_id: Number(roleIdValue) },
            {
                preserveScroll: true,
                onFinish: () => setAssigningUserId(null),
            },
        );
    }

    const permissionsChanged =
        selectedRole !== null &&
        (selectedPermissions.length !== selectedRole.permissions.length ||
            selectedPermissions.some((id) => !selectedRole.permissions.includes(id)));

    return (
        <>
            <Head title="Role & izin | Admin" />
            <AdminLayout>
                <main className="space-y-6 text-[#30251f]">
                    <PageHeader
                        section="Manajemen / Role & Izin"
                        title="Role & izin akses"
                        description="Kelola daftar role, atur matriks izin akses, dan tetapkan role untuk tiap akun."
                        actions={
                            <>
                                <Link
                                    href="/admin/users"
                                    className="inline-flex h-10 items-center justify-center gap-2 rounded-xl border border-[#eae3dd] bg-white px-4 text-sm font-semibold text-[#75665a] transition hover:border-orange-200 hover:text-orange-700"
                                >
                                    <UserRound size={16} /> Daftar user
                                </Link>
                                <Link
                                    href="/admin/roles/create"
                                    className="inline-flex h-10 items-center justify-center gap-2 rounded-xl bg-orange-600 px-4 text-sm font-semibold text-white shadow-sm transition hover:bg-orange-700 focus:outline-none focus:ring-4 focus:ring-orange-200"
                                >
                                    <Plus size={17} /> Tambah role
                                </Link>
                            </>
                        }
                    />

                    {errors?.role && (
                        <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm font-medium text-red-700">
                            {errors.role}
                        </div>
                    )}

                    <div className="grid gap-6 lg:grid-cols-12">
                        <section className="rounded-2xl border border-[#eee8e2] bg-white p-5 shadow-xs lg:col-span-4">
                            <div className="mb-4 flex items-center justify-between">
                                <div>
                                    <h2 className="text-base font-semibold">Daftar role</h2>
                                    <p className="text-xs text-[#8b7b6e]">Pilih role untuk mengatur izin aksesnya.</p>
                                </div>
                                <span className="rounded-full bg-[#f8f5f2] px-2.5 py-1 text-xs font-semibold text-[#75665a]">
                                    {roles.length}
                                </span>
                            </div>

                            <div className="space-y-2.5">
                                {roles.map((role) => {
                                    const isSelected = selectedRole?.id === role.id;

                                    return (
                                        <div
                                            key={role.id}
                                            className={`rounded-xl border p-3.5 transition ${
                                                isSelected
                                                    ? 'border-orange-300 bg-[#fff7f0]'
                                                    : 'border-[#eee8e2] bg-white hover:border-[#dfd5cc]'
                                            }`}
                                        >
                                            <div className="flex items-start justify-between gap-2">
                                                <button
                                                    type="button"
                                                    onClick={() => setSelectedRoleId(role.id)}
                                                    className="min-w-0 flex-1 text-left"
                                                >
                                                    <div className="flex items-center gap-2">
                                                        <span className="truncate text-sm font-semibold capitalize">
                                                            {role.name}
                                                        </span>
                                                        {role.system && (
                                                            <span className="rounded-full bg-orange-100 px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-orange-800">
                                                                Sistem
                                                            </span>
                                                        )}
                                                    </div>
                                                    {role.description && (
                                                        <p className="mt-1 line-clamp-2 text-xs text-[#8b7b6e]">
                                                            {role.description}
                                                        </p>
                                                    )}
                                                    <p className="mt-2 text-[11px] font-medium text-[#958579]">
                                                        {role.permissions.length} izin aktif
                                                    </p>
                                                </button>

                                                {!role.system && (
                                                    <div className="flex shrink-0 items-center gap-1">
                                                        <Link
                                                            href={`/admin/roles/${role.id}/edit`}
                                                            aria-label={`Edit role ${role.name}`}
                                                            title="Edit role"
                                                            className="inline-flex size-8 items-center justify-center rounded-lg border border-[#eae3dd] bg-white text-[#75665a] transition hover:border-orange-300 hover:bg-orange-50 hover:text-orange-700"
                                                        >
                                                            <Pencil size={14} />
                                                        </Link>
                                                        <button
                                                            type="button"
                                                            onClick={() => deleteRole(role)}
                                                            aria-label={`Hapus role ${role.name}`}
                                                            title="Hapus role"
                                                            className="inline-flex size-8 items-center justify-center rounded-lg border border-[#eae3dd] bg-white text-[#75665a] transition hover:border-red-200 hover:bg-red-50 hover:text-red-700"
                                                        >
                                                            <Trash2 size={14} />
                                                        </button>
                                                    </div>
                                                )}
                                            </div>
                                        </div>
                                    );
                                })}
                            </div>
                        </section>

                        <section className="rounded-2xl border border-[#eee8e2] bg-white p-5 shadow-xs lg:col-span-8">
                            {selectedRole ? (
                                <>
                                    <div className="mb-5 flex flex-col gap-3 border-b border-[#f3ede7] pb-4 sm:flex-row sm:items-center sm:justify-between">
                                        <div>
                                            <div className="flex items-center gap-2">
                                                <ShieldCheck size={18} className="text-orange-600" />
                                                <h2 className="text-base font-semibold capitalize">
                                                    Matriks izin: {selectedRole.name}
                                                </h2>
                                            </div>
                                            <p className="mt-1 text-xs text-[#8b7b6e]">
                                                {selectedRole.system
                                                    ? 'Role sistem memiliki akses penuh secara permanen.'
                                                    : 'Centang izin yang diperbolehkan untuk role ini lalu simpan.'}
                                            </p>
                                        </div>

                                        {!selectedRole.system && (
                                            <button
                                                type="button"
                                                onClick={saveRolePermissions}
                                                disabled={savingPermissions || !permissionsChanged}
                                                className="inline-flex h-10 shrink-0 items-center justify-center gap-2 rounded-xl bg-orange-600 px-4 text-sm font-semibold text-white shadow-sm transition hover:bg-orange-700 focus:outline-none focus:ring-4 focus:ring-orange-200 disabled:cursor-not-allowed disabled:opacity-50"
                                            >
                                                <Save size={15} />
                                                {savingPermissions ? 'Menyimpan...' : 'Simpan izin'}
                                            </button>
                                        )}
                                    </div>

                                    {errors?.permissions && (
                                        <div className="mb-4 rounded-xl border border-red-200 bg-red-50 px-3.5 py-2.5 text-xs font-medium text-red-700">
                                            {errors.permissions}
                                        </div>
                                    )}

                                    <div className="grid gap-4 sm:grid-cols-2">
                                        {permissionGroups.map((group) => {
                                            const groupIds = group.permissions.map((permission) => permission.id);
                                            const allChecked =
                                                groupIds.length > 0 &&
                                                groupIds.every((id) => selectedPermissions.includes(id));

                                            return (
                                                <div
                                                    key={group.label}
                                                    className="rounded-xl border border-[#eee8e2] bg-[#fcfbfa] p-4"
                                                >
                                                    <div className="mb-3 flex items-center justify-between gap-2 border-b border-[#efe8e1] pb-2">
                                                        <h3 className="text-xs font-semibold uppercase tracking-[0.08em] text-[#75665a]">
                                                            {group.label}
                                                        </h3>
                                                        {!selectedRole.system && (
                                                            <button
                                                                type="button"
                                                                onClick={() => toggleGroup(group)}
                                                                className="text-[11px] font-semibold text-orange-700 hover:text-orange-800"
                                                            >
                                                                {allChecked ? 'Kosongkan' : 'Pilih semua'}
                                                            </button>
                                                        )}
                                                    </div>

                                                    <div className="space-y-2">
                                                        {group.permissions.map((permission) => {
                                                            const checked = selectedPermissions.includes(permission.id);

                                                            return (
                                                                <label
                                                                    key={permission.id}
                                                                    className={`flex cursor-pointer items-start gap-2.5 rounded-lg p-1.5 text-sm transition ${
                                                                        selectedRole.system
                                                                            ? 'cursor-default opacity-80'
                                                                            : 'hover:bg-white'
                                                                    }`}
                                                                >
                                                                    <input
                                                                        type="checkbox"
                                                                        checked={checked}
                                                                        disabled={selectedRole.system}
                                                                        onChange={() => togglePermission(permission.id)}
                                                                        className="mt-0.5 size-4 rounded border-[#d6cbc2] text-orange-600 focus:ring-orange-500"
                                                                    />
                                                                    <span className="min-w-0">
                                                                        <span className="block text-sm font-medium text-[#30251f]">
                                                                            {permission.label}
                                                                        </span>
                                                                        <span className="block font-mono text-[11px] text-[#958579]">
                                                                            {permission.id}
                                                                        </span>
                                                                    </span>
                                                                </label>
                                                            );
                                                        })}
                                                    </div>
                                                </div>
                                            );
                                        })}
                                    </div>
                                </>
                            ) : (
                                <p className="py-12 text-center text-sm text-[#958579]">Belum ada role tersedia.</p>
                            )}
                        </section>
                    </div>

                    <div className="grid gap-6 lg:grid-cols-12">
                        <section className="rounded-2xl border border-[#eee8e2] bg-white p-5 shadow-xs lg:col-span-5">
                            <div className="mb-4 flex items-center gap-2.5 border-b border-[#f3ede7] pb-3">
                                <span className="flex size-9 items-center justify-center rounded-xl bg-orange-50 text-orange-600">
                                    <KeyRound size={17} />
                                </span>
                                <div>
                                    <h2 className="text-base font-semibold">Tambah izin kustom</h2>
                                    <p className="text-xs text-[#8b7b6e]">Otomatis diberikan ke role admin sistem.</p>
                                </div>
                            </div>

                            <form onSubmit={createPermission} className="space-y-4">
                                <div>
                                    <label htmlFor="perm-name" className="block text-xs font-semibold text-[#5b4d42]">
                                        Kode izin
                                    </label>
                                    <input
                                        id="perm-name"
                                        type="text"
                                        value={permissionForm.data.name}
                                        onChange={(event) => permissionForm.setData('name', event.target.value)}
                                        placeholder="contoh: inventory.adjust"
                                        maxLength={100}
                                        required
                                        className={`mt-1.5 ${inputClassName}`}
                                    />
                                    {permissionForm.errors.name && (
                                        <p className="mt-1 text-xs font-medium text-red-600">
                                            {permissionForm.errors.name}
                                        </p>
                                    )}
                                </div>

                                <div>
                                    <label
                                        htmlFor="perm-description"
                                        className="block text-xs font-semibold text-[#5b4d42]"
                                    >
                                        Deskripsi izin
                                    </label>
                                    <input
                                        id="perm-description"
                                        type="text"
                                        value={permissionForm.data.description}
                                        onChange={(event) => permissionForm.setData('description', event.target.value)}
                                        placeholder="Contoh: Menyesuaikan stok gudang"
                                        maxLength={160}
                                        required
                                        className={`mt-1.5 ${inputClassName}`}
                                    />
                                    {permissionForm.errors.description && (
                                        <p className="mt-1 text-xs font-medium text-red-600">
                                            {permissionForm.errors.description}
                                        </p>
                                    )}
                                </div>

                                <button
                                    type="submit"
                                    disabled={permissionForm.processing}
                                    className="inline-flex h-10 w-full items-center justify-center gap-2 rounded-xl border border-[#eae3dd] bg-[#fcfbfa] px-4 text-sm font-semibold text-[#30251f] transition hover:border-orange-300 hover:bg-orange-50 hover:text-orange-800 disabled:opacity-60"
                                >
                                    <Plus size={16} />
                                    {permissionForm.processing ? 'Menambahkan...' : 'Tambah izin'}
                                </button>
                            </form>
                        </section>

                        <section className="rounded-2xl border border-[#eee8e2] bg-white p-5 shadow-xs lg:col-span-7">
                            <div className="mb-4 flex items-center justify-between border-b border-[#f3ede7] pb-3">
                                <div>
                                    <h2 className="text-base font-semibold">Penetapan role pengguna</h2>
                                    <p className="text-xs text-[#8b7b6e]">
                                        Ubah role aktif tiap akun pengguna di database.
                                    </p>
                                </div>
                                <span className="rounded-full bg-[#f8f5f2] px-2.5 py-1 text-xs font-semibold text-[#75665a]">
                                    {users.length} akun
                                </span>
                            </div>

                            <div className="overflow-x-auto">
                                <table className="w-full text-left text-sm">
                                    <thead>
                                        <tr className="border-b border-[#f3ede7] text-xs uppercase tracking-[0.08em] text-[#958579]">
                                            <th className="py-2.5 pr-3 font-semibold">Pengguna</th>
                                            <th className="py-2.5 pl-3 text-right font-semibold">Role</th>
                                        </tr>
                                    </thead>
                                    <tbody className="divide-y divide-[#f5efe9]">
                                        {users.map((user) => (
                                            <tr key={user.id}>
                                                <td className="py-3 pr-3">
                                                    <p className="font-semibold text-[#30251f]">{user.name}</p>
                                                    <p className="text-xs text-[#8b7b6e]">{user.email}</p>
                                                </td>
                                                <td className="py-3 pl-3 text-right">
                                                    {user.system_role ? (
                                                        <span className="inline-flex items-center gap-1.5 rounded-lg bg-orange-50 px-3 py-1.5 text-xs font-semibold text-orange-800">
                                                            <Check size={13} /> Admin (Permanen)
                                                        </span>
                                                    ) : (
                                                        <select
                                                            aria-label={`Role untuk ${user.name}`}
                                                            value={user.role_id ?? ''}
                                                            disabled={assigningUserId === user.id}
                                                            onChange={(event) =>
                                                                changeUserRole(user, event.target.value)
                                                            }
                                                            className="h-9 rounded-lg border border-[#eae3dd] bg-white px-2.5 text-xs font-semibold text-[#30251f] outline-none transition focus:border-orange-400 focus:ring-4 focus:ring-orange-100 disabled:opacity-60"
                                                        >
                                                            {user.role_id === null && (
                                                                <option value="">Pilih role...</option>
                                                            )}
                                                            {assignableRoles.map((role) => (
                                                                <option key={role.id} value={role.id}>
                                                                    {role.name}
                                                                </option>
                                                            ))}
                                                        </select>
                                                    )}
                                                </td>
                                            </tr>
                                        ))}
                                        {users.length === 0 && (
                                            <tr>
                                                <td colSpan={2} className="py-8 text-center text-sm text-[#958579]">
                                                    Belum ada pengguna terdaftar.
                                                </td>
                                            </tr>
                                        )}
                                    </tbody>
                                </table>
                            </div>
                        </section>
                    </div>
                </main>
            </AdminLayout>
        </>
    );
}
