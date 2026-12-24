import { useEffect, useMemo, useState, type FormEvent } from 'react';
import { Head, Link, router, usePage } from '@inertiajs/react';
import {
    Archive,
    Check,
    Copy,
    KeyRound,
    Pencil,
    Plus,
    RotateCcw,
    Search,
    ShieldCheck,
    UserRound,
    X,
} from 'lucide-react';

import PageHeader from '@/features/admin/components/PageHeader';
import UserEditor, { type RoleOption } from '@/features/users/components/UserEditor';
import { usePermissions } from '@/features/users/usePermissions';
import AdminLayout from '@/layouts/AdminLayout';

interface UserView {
    id: number;
    name: string;
    email: string;
    role_id: number | null;
    role_name: string | null;
    system_role: boolean;
    deleted_at: string | null;
}

interface TemporaryPassword {
    name: string;
    email: string;
    value: string;
}

interface Props {
    users: UserView[];
    roles: RoleOption[];
}

interface PageProps extends Record<string, unknown> {
    errors?: Record<string, string>;
}

const inputClassName =
    'h-10 w-full rounded-xl border border-[#eae3dd] bg-white px-3 text-sm text-[#30251f] outline-none transition placeholder:text-[#a89a8e] focus:border-orange-400 focus:ring-4 focus:ring-orange-100';

function isTemporaryPassword(value: unknown): value is TemporaryPassword {
    return (
        typeof value === 'object' &&
        value !== null &&
        typeof (value as TemporaryPassword).name === 'string' &&
        typeof (value as TemporaryPassword).email === 'string' &&
        typeof (value as TemporaryPassword).value === 'string'
    );
}

export default function UserIndex({ users, roles }: Props) {
    const page = usePage<PageProps>();
    const showArchived = new URLSearchParams(page.url.split('?')[1] ?? '').get('view') === 'archived';
    const permissions = usePermissions();
    const errors = page.props.errors;
    const flashedPassword = isTemporaryPassword(page.flash?.temporary_password) ? page.flash.temporary_password : null;

    const [search, setSearch] = useState('');
    const [isFormOpen, setIsFormOpen] = useState(false);
    const [editingId, setEditingId] = useState<number | null>(null);
    const [name, setName] = useState('');
    const [email, setEmail] = useState('');
    const [roleId, setRoleId] = useState('');
    const [processing, setProcessing] = useState(false);
    const [oneTimePassword, setOneTimePassword] = useState<TemporaryPassword | null>(flashedPassword);
    const [copied, setCopied] = useState(false);

    useEffect(() => {
        if (flashedPassword) {
            setOneTimePassword(flashedPassword);
            setCopied(false);
        }
    }, [flashedPassword]);

    const defaultRoleId = useMemo(() => {
        const assignable = roles.filter((item) => !item.system);
        return String(assignable.find((item) => item.name === 'kasir')?.id ?? assignable[0]?.id ?? '');
    }, [roles]);

    const filteredUsers = useMemo(() => {
        const query = search.trim().toLocaleLowerCase('id-ID');
        return users.filter(
            (user) =>
                showArchived === Boolean(user.deleted_at) &&
                `${user.name} ${user.email} ${user.role_name ?? ''}`.toLocaleLowerCase('id-ID').includes(query),
        );
    }, [search, showArchived, users]);

    const editingUser = useMemo(
        () => (editingId !== null ? users.find((user) => user.id === editingId) : undefined),
        [editingId, users],
    );

    function resetForm() {
        setIsFormOpen(false);
        setEditingId(null);
        setName('');
        setEmail('');
        setRoleId(defaultRoleId);
    }

    function openCreateForm() {
        setEditingId(null);
        setName('');
        setEmail('');
        setRoleId(defaultRoleId);
        setIsFormOpen(true);
    }

    function openEditForm(user: UserView) {
        setEditingId(user.id);
        setName(user.name);
        setEmail(user.email);
        setRoleId(user.role_id ? String(user.role_id) : defaultRoleId);
        setIsFormOpen(true);
    }

    function submit(event: FormEvent<HTMLFormElement>) {
        event.preventDefault();
        const cleanName = name.trim();
        const cleanEmail = email.trim().toLocaleLowerCase();
        if (!cleanName || !cleanEmail) return;

        const payload = {
            name: cleanName,
            email: cleanEmail,
            role_id: editingUser?.system_role ? editingUser.role_id : Number(roleId),
        };

        setProcessing(true);
        if (editingId !== null) {
            router.put(`/admin/users/${editingId}`, payload, {
                preserveScroll: true,
                onSuccess: () => resetForm(),
                onFinish: () => setProcessing(false),
            });
        } else {
            router.post('/admin/users', payload, {
                preserveScroll: true,
                onSuccess: () => resetForm(),
                onFinish: () => setProcessing(false),
            });
        }
    }

    function resetPassword(user: UserView) {
        if (
            !window.confirm(
                `Buat password sementara baru untuk ${user.name}? Password lama tidak dapat dilihat kembali.`,
            )
        )
            return;

        router.post(
            `/admin/users/${user.id}/reset-password`,
            {},
            {
                preserveScroll: true,
            },
        );
    }

    function archiveUser(user: UserView) {
        if (user.system_role) {
            window.alert('Akun dengan role Admin tidak dapat diarsipkan.');
            return;
        }
        if (!window.confirm(`Arsipkan akun ${user.name}? Akun bisa dipulihkan nanti.`)) return;

        router.delete(`/admin/users/${user.id}`, {
            preserveScroll: true,
            onSuccess: () => {
                if (editingId === user.id) resetForm();
            },
        });
    }

    function restoreUser(user: UserView) {
        router.post(
            `/admin/users/${user.id}/restore`,
            {},
            {
                preserveScroll: true,
            },
        );
    }

    async function copyTemporaryPassword() {
        if (!oneTimePassword) return;
        await navigator.clipboard.writeText(oneTimePassword.value);
        setCopied(true);
    }

    return (
        <>
            <Head title="Manajemen user | Admin" />
            <AdminLayout>
                <main className="text-[#30251f]">
                    <PageHeader
                        section="Manajemen / User"
                        title={showArchived ? 'Arsip akun' : 'Daftar user'}
                        description={
                            showArchived
                                ? 'Akun yang diarsipkan bisa dipulihkan kembali.'
                                : 'Kelola user toko dan tetapkan role aksesnya.'
                        }
                        actions={
                            <>
                                <Link
                                    href={showArchived ? '/admin/users' : '/admin/users?view=archived'}
                                    className="inline-flex h-10 items-center justify-center gap-2 rounded-xl border border-[#eae3dd] bg-white px-4 text-sm font-semibold text-[#75665a] transition hover:border-orange-200 hover:text-orange-700"
                                >
                                    {showArchived ? <UserRound size={16} /> : <Archive size={16} />}
                                    {showArchived ? 'Kembali ke user' : 'Arsip akun'}
                                </Link>
                                {!showArchived && (
                                    <>
                                        {permissions.includes('roles.manage') && (
                                            <Link
                                                href="/admin/roles"
                                                className="inline-flex h-10 items-center justify-center gap-2 rounded-xl border border-[#eae3dd] bg-white px-4 text-sm font-semibold text-[#75665a] transition hover:border-orange-200 hover:text-orange-700"
                                            >
                                                <ShieldCheck size={16} /> Peran & izin
                                            </Link>
                                        )}
                                        <button
                                            type="button"
                                            onClick={openCreateForm}
                                            className="inline-flex h-10 items-center justify-center gap-2 rounded-xl bg-orange-600 px-4 text-sm font-semibold text-white shadow-sm transition hover:bg-orange-700 focus:outline-none focus:ring-4 focus:ring-orange-200"
                                        >
                                            <Plus size={17} /> Tambah user
                                        </button>
                                    </>
                                )}
                            </>
                        }
                    />

                    {!isFormOpen && errors?.user && (
                        <div className="mb-5 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm font-medium text-red-700">
                            {errors.user}
                        </div>
                    )}

                    {isFormOpen && (
                        <UserEditor
                            editingId={editingId}
                            name={name}
                            email={email}
                            roleId={roleId}
                            roles={roles}
                            roleLocked={Boolean(editingUser?.system_role)}
                            processing={processing}
                            errors={errors}
                            onNameChange={setName}
                            onEmailChange={setEmail}
                            onRoleChange={setRoleId}
                            onSubmit={submit}
                            onClose={resetForm}
                        />
                    )}

                    {oneTimePassword && (
                        <section
                            className="mb-5 rounded-2xl border border-emerald-200 bg-emerald-50 p-4 sm:p-5"
                            role="status"
                        >
                            <div className="flex items-start justify-between gap-3">
                                <div>
                                    <h2 className="text-sm font-semibold text-emerald-900">Password sementara siap</h2>
                                    <p className="mt-1 text-xs leading-5 text-emerald-800">
                                        Untuk {oneTimePassword.name} ({oneTimePassword.email}). Salin sekarang; password
                                        tidak akan ditampilkan lagi setelah panel ditutup.
                                    </p>
                                    <code className="mt-3 inline-block rounded-lg border border-emerald-200 bg-white px-3 py-2 font-mono text-sm font-semibold tracking-wide text-[#30251f]">
                                        {oneTimePassword.value}
                                    </code>
                                    <button
                                        type="button"
                                        onClick={() => void copyTemporaryPassword()}
                                        className="ml-2 inline-flex h-9 items-center gap-1.5 rounded-lg bg-emerald-700 px-3 text-xs font-semibold text-white hover:bg-emerald-800"
                                    >
                                        {copied ? <Check size={14} /> : <Copy size={14} />}
                                        {copied ? 'Tersalin' : 'Salin password'}
                                    </button>
                                </div>
                                <button
                                    type="button"
                                    onClick={() => setOneTimePassword(null)}
                                    aria-label="Tutup password sementara"
                                    className="inline-flex size-8 shrink-0 items-center justify-center rounded-lg text-emerald-800 hover:bg-emerald-100"
                                >
                                    <X size={16} />
                                </button>
                            </div>
                        </section>
                    )}

                    <section className="rounded-2xl border border-[#eee7e1] bg-white p-4 sm:p-6">
                        <div className="mb-5 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                            <div>
                                <h2 className="font-semibold">
                                    {showArchived ? 'Akun diarsipkan' : 'Semua user aktif'}
                                </h2>
                                <p className="mt-1 text-sm text-[#958579]">{filteredUsers.length} user</p>
                            </div>
                            <label className="relative block sm:w-72">
                                <Search
                                    size={17}
                                    className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-[#a39386]"
                                />
                                <input
                                    type="search"
                                    value={search}
                                    onChange={(event) => setSearch(event.target.value)}
                                    placeholder="Cari nama atau email..."
                                    aria-label="Cari user"
                                    className={`${inputClassName} pl-10`}
                                />
                            </label>
                        </div>
                        <div className="overflow-x-auto">
                            <table className="w-full min-w-[680px] border-collapse text-left">
                                <thead>
                                    <tr className="border-y border-[#f0eae5] text-xs font-semibold uppercase tracking-wide text-[#958579]">
                                        <th className="px-3 py-3">User</th>
                                        <th className="px-3 py-3">Role</th>
                                        <th className="px-3 py-3">Password</th>
                                        <th className="px-3 py-3 text-right">Aksi</th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-[#f2ede9]">
                                    {filteredUsers.map((user) => (
                                        <tr key={user.id} className="text-sm">
                                            <td className="px-3 py-3.5">
                                                <div className="flex items-center gap-3">
                                                    <span className="flex size-10 items-center justify-center rounded-xl bg-[#fff0e4] text-orange-700">
                                                        <UserRound size={17} />
                                                    </span>
                                                    <div className="min-w-0">
                                                        <p className="font-semibold">{user.name}</p>
                                                        <p className="mt-0.5 text-xs text-[#958579]">{user.email}</p>
                                                    </div>
                                                </div>
                                            </td>
                                            <td className="px-3 py-3.5">
                                                <span className="inline-flex rounded-full bg-[#f7f3ef] px-2.5 py-1 text-xs font-semibold capitalize text-[#75665a]">
                                                    {user.role_name ?? 'Belum ada role'}
                                                </span>
                                                {user.system_role && (
                                                    <span className="ml-2 text-[11px] text-[#958579]">Permanen</span>
                                                )}
                                            </td>
                                            <td className="px-3 py-3.5">
                                                {showArchived ? (
                                                    <span className="text-xs text-[#958579]">Diarsipkan</span>
                                                ) : (
                                                    <button
                                                        type="button"
                                                        onClick={() => resetPassword(user)}
                                                        className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-[#eae3dd] px-2.5 text-xs font-semibold text-[#75665a] transition hover:border-orange-200 hover:bg-orange-50 hover:text-orange-700"
                                                    >
                                                        <KeyRound size={14} /> Reset password
                                                    </button>
                                                )}
                                            </td>
                                            <td className="px-3 py-3.5 text-right">
                                                {showArchived ? (
                                                    <button
                                                        type="button"
                                                        onClick={() => restoreUser(user)}
                                                        aria-label={`Pulihkan user ${user.name}`}
                                                        title="Pulihkan user"
                                                        className="inline-flex size-9 items-center justify-center rounded-lg border border-[#eae3dd] text-[#75665a] transition hover:border-emerald-300 hover:bg-emerald-50 hover:text-emerald-700"
                                                    >
                                                        <RotateCcw size={15} />
                                                    </button>
                                                ) : (
                                                    <div className="flex justify-end gap-2">
                                                        <button
                                                            type="button"
                                                            onClick={() => openEditForm(user)}
                                                            aria-label={`Edit user ${user.name}`}
                                                            title="Edit user"
                                                            className="inline-flex size-9 items-center justify-center rounded-lg border border-[#eae3dd] text-[#75665a] transition hover:border-orange-300 hover:bg-orange-50 hover:text-orange-700"
                                                        >
                                                            <Pencil size={15} />
                                                        </button>
                                                        <button
                                                            type="button"
                                                            onClick={() => archiveUser(user)}
                                                            aria-label={`Arsipkan user ${user.name}`}
                                                            title="Arsipkan user"
                                                            className="inline-flex size-9 items-center justify-center rounded-lg border border-[#eae3dd] text-[#75665a] transition hover:border-red-200 hover:bg-red-50 hover:text-red-700"
                                                        >
                                                            <Archive size={15} />
                                                        </button>
                                                    </div>
                                                )}
                                            </td>
                                        </tr>
                                    ))}
                                    {filteredUsers.length === 0 && (
                                        <tr>
                                            <td colSpan={4} className="px-3 py-12 text-center text-sm text-[#958579]">
                                                User tidak ditemukan.
                                            </td>
                                        </tr>
                                    )}
                                </tbody>
                            </table>
                        </div>
                    </section>
                </main>
            </AdminLayout>
        </>
    );
}
