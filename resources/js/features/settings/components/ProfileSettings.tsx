import { useState } from 'react';
import { useForm } from '@inertiajs/react';
import { Camera } from 'lucide-react';

import SettingsSaveButton from './SettingsSaveButton';

interface ProfileProps {
    profile: {
        name: string;
        email: string;
    };
}

export default function ProfileSettings({ profile }: ProfileProps) {
    const [avatar, setAvatar] = useState('/images/cashier-avatar.svg');
    const [notice, setNotice] = useState('');
    const { data, setData, put, processing, errors } = useForm({
        name: profile.name,
        email: profile.email,
    });

    function saveChanges() {
        setNotice('');
        put('/settings/profile', {
            preserveScroll: true,
            onSuccess: () => {
                setNotice('Profil berhasil diperbarui.');
                window.setTimeout(() => setNotice(''), 3000);
            },
        });
    }

    return (
        <div className="rounded-2xl border border-[#eee7e1] bg-white p-5 sm:p-7">
            <div className="mb-6">
                <h2 className="text-xl font-semibold">Profil kasir</h2>
                <p className="mt-1 text-sm text-[#8b7b6e]">Atur nama dan foto yang tampil pada akun Anda.</p>
            </div>
            <label className="mb-6 flex w-fit cursor-pointer items-center gap-4">
                <img
                    src={avatar}
                    alt="Foto profil kasir"
                    className="size-20 rounded-full border border-[#eee7e1] object-cover"
                />
                <span className="inline-flex h-10 items-center gap-2 rounded-xl border border-[#eae3dd] px-3 text-sm font-semibold text-[#59483c] hover:border-orange-300">
                    <Camera size={16} /> Ganti foto
                </span>
                <input
                    type="file"
                    accept="image/*"
                    className="sr-only"
                    onChange={(event) => {
                        const file = event.target.files?.[0];
                        if (file) setAvatar(URL.createObjectURL(file));
                    }}
                />
            </label>
            <label className="mb-4 block max-w-xl">
                <span className="mb-1.5 block text-sm font-medium">Nama lengkap</span>
                <input
                    value={data.name}
                    disabled={processing}
                    onChange={(event) => setData('name', event.target.value)}
                    className="h-11 w-full rounded-xl border border-[#eae3dd] px-3 text-sm outline-none focus:border-orange-400 focus:ring-4 focus:ring-orange-100 disabled:bg-[#f8f5f2]"
                />
                {errors.name && <p className="mt-1.5 text-xs font-medium text-red-600">{errors.name}</p>}
            </label>
            <label className="mb-6 block max-w-xl">
                <span className="mb-1.5 block text-sm font-medium">Email</span>
                <input
                    type="email"
                    value={data.email}
                    disabled={processing}
                    onChange={(event) => setData('email', event.target.value)}
                    className="h-11 w-full rounded-xl border border-[#eae3dd] px-3 text-sm outline-none focus:border-orange-400 focus:ring-4 focus:ring-orange-100 disabled:bg-[#f8f5f2]"
                />
                {errors.email && <p className="mt-1.5 text-xs font-medium text-red-600">{errors.email}</p>}
            </label>
            <SettingsSaveButton notice={notice} onSave={saveChanges} />
        </div>
    );
}
