import { useState } from 'react';
import { router, useForm } from '@inertiajs/react';
import { Check, LogOut } from 'lucide-react';

import SettingsSaveButton from './SettingsSaveButton';

const passwordFields = [
    { key: 'current_password', label: 'Kata sandi saat ini', autoComplete: 'current-password' },
    { key: 'password', label: 'Kata sandi baru', autoComplete: 'new-password' },
    { key: 'password_confirmation', label: 'Ulangi kata sandi baru', autoComplete: 'new-password' },
] as const;

export default function SecuritySettings() {
    const [showLogoutDialog, setShowLogoutDialog] = useState(false);
    const { data, setData, put, processing, errors, reset } = useForm({
        current_password: '',
        password: '',
        password_confirmation: '',
    });

    function saveChanges() {
        put('/settings/security', {
            preserveScroll: true,
            onSuccess: () => {
                reset();
                setShowLogoutDialog(true);
            },
        });
    }

    return (
        <>
            <div className="rounded-2xl border border-[#eee7e1] bg-white p-5 sm:p-7">
                <div className="mb-6">
                    <h2 className="text-xl font-semibold">Keamanan akun</h2>
                    <p className="mt-1 text-sm text-[#8b7b6e]">Perbarui kata sandi untuk menjaga akun tetap aman.</p>
                </div>
                <div className="space-y-4">
                    {passwordFields.map((field) => (
                        <label key={field.key} className="block max-w-xl">
                            <span className="mb-1.5 block text-sm font-medium">{field.label}</span>
                            <input
                                type="password"
                                autoComplete={field.autoComplete}
                                disabled={processing}
                                value={data[field.key]}
                                onChange={(event) => setData(field.key, event.target.value)}
                                className="h-11 w-full rounded-xl border border-[#eae3dd] px-3 text-sm outline-none focus:border-orange-400 focus:ring-4 focus:ring-orange-100 disabled:bg-[#f8f5f2]"
                            />
                            {errors[field.key] && (
                                <p className="mt-1.5 text-xs font-medium text-red-600">{errors[field.key]}</p>
                            )}
                        </label>
                    ))}
                </div>
                <div className="mt-6">
                    <SettingsSaveButton notice="" onSave={saveChanges} />
                </div>
            </div>

            {showLogoutDialog && (
                <div
                    role="dialog"
                    aria-modal="true"
                    aria-labelledby="password-updated-title"
                    className="fixed inset-0 z-50 flex items-center justify-center bg-[#30251f]/40 p-4 backdrop-blur-xs"
                >
                    <div className="w-full max-w-md rounded-2xl border border-[#eee7e1] bg-white p-6 shadow-xl">
                        <div className="mb-4 flex size-11 items-center justify-center rounded-xl bg-emerald-50 text-emerald-700">
                            <Check size={20} />
                        </div>
                        <h3 id="password-updated-title" className="text-lg font-semibold text-[#30251f]">
                            Kata sandi diperbarui
                        </h3>
                        <p className="mt-1.5 text-sm leading-relaxed text-[#75665a]">
                            Kata sandi Anda berhasil diubah. Apakah Anda ingin keluar sekarang untuk masuk ulang dengan
                            kata sandi baru, atau tetap masuk?
                        </p>
                        <div className="mt-6 flex flex-wrap justify-end gap-2.5">
                            <button
                                type="button"
                                onClick={() => setShowLogoutDialog(false)}
                                className="inline-flex h-10 items-center justify-center rounded-xl border border-[#eae3dd] bg-white px-4 text-sm font-semibold text-[#75665a] transition hover:bg-[#f8f5f2]"
                            >
                                Tetap masuk
                            </button>
                            <button
                                type="button"
                                onClick={() => router.post('/logout')}
                                className="inline-flex h-10 items-center justify-center gap-2 rounded-xl bg-orange-600 px-4 text-sm font-semibold text-white transition hover:bg-orange-700"
                            >
                                <LogOut size={16} /> Logout sekarang
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </>
    );
}
