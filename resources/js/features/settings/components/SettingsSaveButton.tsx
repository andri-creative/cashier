import { Check, Save } from 'lucide-react';

export default function SettingsSaveButton({ notice, onSave }: { notice: string; onSave: () => void }) {
    return (
        <div className="flex flex-wrap items-center gap-3">
            <button
                type="button"
                onClick={onSave}
                className="inline-flex h-10 items-center gap-2 rounded-xl bg-orange-600 px-4 text-sm font-semibold text-white transition hover:bg-orange-700"
            >
                <Save size={16} /> Simpan perubahan
            </button>
            {notice && (
                <span role="status" className="inline-flex items-center gap-1.5 text-sm text-emerald-700">
                    <Check size={16} /> {notice}
                </span>
            )}
        </div>
    );
}
