import { Check, X } from 'lucide-react';

type CategoryEditorProps = {
    editingId: string | null;
    name: string;
    onNameChange: (name: string) => void;
    onSubmit: (event: React.FormEvent<HTMLFormElement>) => void;
    onClose: () => void;
};

const inputClassName =
    'h-10 w-full rounded-xl border border-[#eae3dd] bg-white px-3 text-sm text-[#30251f] outline-none transition placeholder:text-[#a89a8e] focus:border-orange-400 focus:ring-4 focus:ring-orange-100';

export default function CategoryEditor({ editingId, name, onNameChange, onSubmit, onClose }: CategoryEditorProps) {
    return (
        <form onSubmit={onSubmit} className="mb-5 rounded-2xl border border-orange-100 bg-orange-50/50 p-4 sm:p-5">
            <div className="mb-4 flex items-start justify-between gap-3">
                <div>
                    <h2 className="text-sm font-semibold">{editingId ? 'Ubah kategori' : 'Kategori baru'}</h2>
                    <p className="mt-1 text-xs text-[#958579]">Kode kategori akan dibuat otomatis.</p>
                </div>
                <button
                    type="button"
                    onClick={onClose}
                    aria-label="Tutup formulir kategori"
                    className="inline-flex size-8 items-center justify-center rounded-lg text-[#958579] hover:bg-white hover:text-[#30251f]"
                >
                    <X size={16} />
                </button>
            </div>
            <div className="flex flex-col gap-3 sm:flex-row">
                <label className="min-w-0 flex-1">
                    <span className="mb-1.5 block text-xs font-semibold text-[#59483c]">Nama kategori</span>
                    <input
                        required
                        autoFocus
                        maxLength={60}
                        value={name}
                        onChange={(event) => onNameChange(event.target.value)}
                        placeholder="Contoh: Sayuran"
                        className={inputClassName}
                    />
                </label>
                <div className="flex items-end gap-2">
                    <button
                        type="button"
                        onClick={onClose}
                        className="h-10 rounded-xl border border-[#eae3dd] bg-white px-4 text-sm font-semibold text-[#75665a] hover:bg-[#fcfbfa]"
                    >
                        Batal
                    </button>
                    <button
                        type="submit"
                        className="inline-flex h-10 items-center gap-2 rounded-xl bg-orange-600 px-4 text-sm font-semibold text-white hover:bg-orange-700"
                    >
                        <Check size={16} /> Simpan
                    </button>
                </div>
            </div>
        </form>
    );
}
