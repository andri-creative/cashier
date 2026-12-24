import type { FormEvent } from 'react';
import { Head, Link, useForm } from '@inertiajs/react';
import { ArrowLeft, KeyRound, Save } from 'lucide-react';

import PageHeader from '@/features/admin/components/PageHeader';
import AdminLayout from '@/layouts/AdminLayout';

export interface RoleView {
    id: number;
    name: string;
    description: string | null;
    permissions: string[];
    system: boolean;
}

interface Props {
    role: RoleView | null;
}

const inputClassName =
    'mt-2 h-11 w-full rounded-xl border border-[#eae3dd] bg-white px-3.5 text-sm text-[#30251f] outline-none transition placeholder:text-[#a89a8e] focus:border-orange-400 focus:ring-4 focus:ring-orange-100 disabled:bg-[#f8f5f2] disabled:text-[#958579]';

export default function RoleForm({ role }: Props) {
    const isEditing = Boolean(role);
    const isSystem = Boolean(role?.system);

    const { data, setData, post, put, processing, errors } = useForm({
        name: role?.name ?? '',
        description: role?.description ?? '',
    });

    function submit(event: FormEvent<HTMLFormElement>) {
        event.preventDefault();
        if (isSystem) return;

        if (role) {
            put(`/admin/roles/${role.id}`);
        } else {
            post('/admin/roles');
        }
    }

    return (
        <>
            <Head title={`${isEditing ? 'Edit role' : 'Tambah role'} | Admin`} />
            <AdminLayout>
                <main className="text-[#30251f]">
                    <PageHeader
                        section="Manajemen / Role & Izin"
                        title={isEditing ? `Edit role: ${role?.name}` : 'Tambah role baru'}
                        description={
                            isEditing
                                ? 'Perbarui nama dan deskripsi role. Pengaturan izin dilakukan di halaman matriks role.'
                                : 'Buat role baru lalu atur daftar izin aksesnya.'
                        }
                        actions={
                            <Link
                                href="/admin/roles"
                                className="inline-flex h-10 items-center justify-center gap-2 rounded-xl border border-[#eae3dd] bg-white px-4 text-sm font-semibold text-[#75665a] transition hover:border-orange-200 hover:text-orange-700"
                            >
                                <ArrowLeft size={16} /> Kembali ke role
                            </Link>
                        }
                    />

                    <section className="mx-auto max-w-2xl rounded-2xl border border-[#eee8e2] bg-white p-6 shadow-xs">
                        <div className="mb-6 flex items-center gap-3 border-b border-[#f3ede7] pb-4">
                            <span className="flex size-10 items-center justify-center rounded-xl bg-orange-50 text-orange-600">
                                <KeyRound size={19} />
                            </span>
                            <div>
                                <h2 className="text-base font-semibold">Informasi role</h2>
                                <p className="text-xs text-[#8b7b6e]">
                                    Nama role harus unik dan tidak boleh menggunakan nama sistem admin.
                                </p>
                            </div>
                        </div>

                        {isSystem && (
                            <div className="mb-5 rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-800">
                                Role bawaan sistem (<span className="font-semibold">admin</span>) tidak dapat diubah.
                            </div>
                        )}

                        <form onSubmit={submit} className="space-y-5">
                            <div>
                                <label htmlFor="role-name" className="block text-sm font-semibold text-[#30251f]">
                                    Nama role
                                </label>
                                <input
                                    id="role-name"
                                    type="text"
                                    value={data.name}
                                    onChange={(event) => setData('name', event.target.value)}
                                    disabled={isSystem || processing}
                                    maxLength={60}
                                    required
                                    placeholder="Contoh: supervisor"
                                    className={inputClassName}
                                />
                                {errors.name && (
                                    <p className="mt-1.5 text-xs font-medium text-red-600">{errors.name}</p>
                                )}
                            </div>

                            <div>
                                <label
                                    htmlFor="role-description"
                                    className="block text-sm font-semibold text-[#30251f]"
                                >
                                    Deskripsi <span className="font-normal text-[#958579]">(opsional)</span>
                                </label>
                                <textarea
                                    id="role-description"
                                    rows={3}
                                    value={data.description}
                                    onChange={(event) => setData('description', event.target.value)}
                                    disabled={isSystem || processing}
                                    maxLength={160}
                                    placeholder="Ringkasan tanggung jawab dan akses role ini"
                                    className="mt-2 w-full rounded-xl border border-[#eae3dd] bg-white px-3.5 py-2.5 text-sm text-[#30251f] outline-none transition placeholder:text-[#a89a8e] focus:border-orange-400 focus:ring-4 focus:ring-orange-100 disabled:bg-[#f8f5f2] disabled:text-[#958579]"
                                />
                                {errors.description && (
                                    <p className="mt-1.5 text-xs font-medium text-red-600">{errors.description}</p>
                                )}
                            </div>

                            <div className="flex items-center justify-end gap-3 border-t border-[#f3ede7] pt-5">
                                <Link
                                    href="/admin/roles"
                                    className="inline-flex h-10 items-center justify-center rounded-xl border border-[#eae3dd] bg-white px-4 text-sm font-semibold text-[#75665a] transition hover:bg-[#f8f5f2]"
                                >
                                    Batal
                                </Link>
                                {!isSystem && (
                                    <button
                                        type="submit"
                                        disabled={processing}
                                        className="inline-flex h-10 items-center justify-center gap-2 rounded-xl bg-orange-600 px-5 text-sm font-semibold text-white shadow-sm transition hover:bg-orange-700 focus:outline-none focus:ring-4 focus:ring-orange-200 disabled:opacity-60"
                                    >
                                        <Save size={16} />
                                        {processing ? 'Menyimpan...' : isEditing ? 'Simpan perubahan' : 'Buat role'}
                                    </button>
                                )}
                            </div>
                        </form>
                    </section>
                </main>
            </AdminLayout>
        </>
    );
}
