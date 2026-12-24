import { Check, ChevronDown, X } from 'lucide-react';

export interface RoleOption {
    id: number;
    name: string;
    system: boolean;
}

type UserEditorProps = {
    editingId: number | null;
    name: string;
    email: string;
    roleId: string;
    roles: RoleOption[];
    roleLocked: boolean;
    processing?: boolean;
    errors?: Record<string, string>;
    onNameChange: (value: string) => void;
    onEmailChange: (value: string) => void;
    onRoleChange: (value: string) => void;
    onSubmit: (event: React.FormEvent<HTMLFormElement>) => void;
    onClose: () => void;
};

const inputClassName =
    'h-10 w-full rounded-xl border border-[#eae3dd] bg-white px-3 text-sm text-[#30251f] outline-none transition placeholder:text-[#a89a8e] focus:border-orange-400 focus:ring-4 focus:ring-orange-100';

export default function UserEditor({
    editingId,
    name,
    email,
    roleId,
    roles,
    roleLocked,
    processing = false,
    errors,
    onNameChange,
    onEmailChange,
    onRoleChange,
    onSubmit,
    onClose,
}: UserEditorProps) {
    const isAdmin = roleLocked;
    const selectableRoles = isAdmin ? roles : roles.filter((item) => !item.system);
    const firstError = errors?.name || errors?.email || errors?.role_id || errors?.user;

    return (
        <form onSubmit={onSubmit} className="mb-5 rounded-2xl border border-orange-100 bg-orange-50/50 p-4 sm:p-5">
            <div className="mb-4 flex items-start justify-between gap-3">
                <div>
                    <h2 className="text-sm font-semibold">{editingId ? 'Edit user' : 'User baru'}</h2>
                    <p className="mt-1 text-xs text-[#958579]">Isi nama, email, dan role user.</p>
                </div>
                <button
                    type="button"
                    onClick={onClose}
                    aria-label="Tutup formulir user"
                    className="inline-flex size-8 items-center justify-center rounded-lg text-[#958579] hover:bg-white hover:text-[#30251f]"
                >
                    <X size={16} />
                </button>
            </div>
            {firstError && (
                <p
                    role="alert"
                    className="mb-3 rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-xs text-red-700"
                >
                    {firstError}
                </p>
            )}
            <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-[1fr_1fr_220px_auto]">
                <label className="min-w-0">
                    <span className="mb-1.5 block text-xs font-semibold text-[#59483c]">Nama lengkap</span>
                    <input
                        required
                        autoFocus
                        maxLength={100}
                        value={name}
                        disabled={processing}
                        onChange={(event) => onNameChange(event.target.value)}
                        placeholder="Nama user"
                        className={inputClassName}
                    />
                </label>
                <label className="min-w-0">
                    <span className="mb-1.5 block text-xs font-semibold text-[#59483c]">Email</span>
                    <input
                        required
                        type="email"
                        maxLength={255}
                        value={email}
                        disabled={processing}
                        onChange={(event) => onEmailChange(event.target.value)}
                        placeholder="nama@toko.com"
                        className={inputClassName}
                    />
                </label>
                <label className="min-w-0">
                    <span className="mb-1.5 block text-xs font-semibold text-[#59483c]">Role</span>
                    <span className="relative block">
                        <select
                            required={!isAdmin}
                            value={roleId}
                            disabled={isAdmin || processing}
                            onChange={(event) => onRoleChange(event.target.value)}
                            className={`${inputClassName} appearance-none pr-9 capitalize disabled:cursor-not-allowed disabled:bg-[#f8f5f2]`}
                        >
                            {!isAdmin && selectableRoles.length === 0 && <option value="">Belum ada role</option>}
                            {selectableRoles.map((item) => (
                                <option key={item.id} value={item.id}>
                                    {item.name}
                                </option>
                            ))}
                        </select>
                        {!isAdmin && (
                            <ChevronDown
                                size={15}
                                aria-hidden="true"
                                className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-[#958579]"
                            />
                        )}
                    </span>
                    {isAdmin && <span className="mt-1 block text-[11px] text-[#958579]">Role Admin permanen.</span>}
                </label>
                <div className="flex items-end gap-2 xl:pb-0.5">
                    <button
                        type="button"
                        onClick={onClose}
                        disabled={processing}
                        className="h-10 rounded-xl border border-[#eae3dd] bg-white px-4 text-sm font-semibold text-[#75665a] hover:bg-[#fcfbfa] disabled:opacity-60"
                    >
                        Batal
                    </button>
                    <button
                        type="submit"
                        disabled={processing || (!isAdmin && selectableRoles.length === 0)}
                        className="inline-flex h-10 items-center gap-2 rounded-xl bg-orange-600 px-4 text-sm font-semibold text-white hover:bg-orange-700 disabled:opacity-60"
                    >
                        <Check size={16} /> {processing ? 'Menyimpan...' : editingId ? 'Simpan' : 'Tambah'}
                    </button>
                </div>
            </div>
        </form>
    );
}
