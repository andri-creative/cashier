import { useState } from 'react';
import { Building2, ReceiptText } from 'lucide-react';

import SettingsSaveButton from './SettingsSaveButton';
import { getStoreSettings, saveStoreSettings, type StoreSettings as StoreSettingsValues } from '../store-settings';

const inputClassName =
    'mt-1.5 h-11 w-full rounded-xl border border-[#eae3dd] bg-white px-3 text-sm text-[#30251f] outline-none transition placeholder:text-[#aa9d92] focus:border-orange-400 focus:ring-4 focus:ring-orange-100';

const posOptions: {
    key: 'showCustomerName' | 'showTableSelection' | 'showTakeaway' | 'showPromoCode' | 'cashEnabled' | 'qrisEnabled';
    label: string;
    description: string;
}[] = [
    {
        key: 'showCustomerName',
        label: 'Nama pelanggan',
        description: 'Tampilkan kolom nama pelanggan di detail pesanan.',
    },
    { key: 'showTableSelection', label: 'Pilih meja', description: 'Tampilkan pilihan meja atau bawa pulang di POS.' },
    { key: 'showTakeaway', label: 'Bawa pulang', description: 'Tampilkan opsi pesanan bawa pulang di pilihan meja.' },
    { key: 'showPromoCode', label: 'Kode promo', description: 'Tampilkan tombol untuk memasukkan kode promo.' },
    { key: 'cashEnabled', label: 'Pembayaran tunai', description: 'Tampilkan metode pembayaran tunai di POS.' },
    { key: 'qrisEnabled', label: 'Pembayaran QRIS', description: 'Tampilkan metode pembayaran QRIS di POS.' },
];

export default function StoreSettings() {
    const [values, setValues] = useState<StoreSettingsValues>(getStoreSettings);
    const [notice, setNotice] = useState('');

    function update<K extends keyof StoreSettingsValues>(key: K, value: StoreSettingsValues[K]) {
        setValues((current) => ({ ...current, [key]: value }));
    }

    function saveChanges() {
        if (!values.cashEnabled && !values.qrisEnabled) {
            setNotice('Aktifkan minimal satu metode pembayaran.');
            window.setTimeout(() => setNotice(''), 3000);
            return;
        }
        saveStoreSettings(values);
        setNotice('Pengaturan toko tersimpan.');
        window.setTimeout(() => setNotice(''), 3000);
    }

    return (
        <div className="space-y-5">
            <section className="rounded-2xl border border-[#eee7e1] bg-white p-5 sm:p-7">
                <div className="mb-6 flex items-start gap-3">
                    <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-orange-50 text-orange-700">
                        <Building2 size={19} />
                    </span>
                    <div>
                        <h2 className="text-xl font-semibold">Informasi toko</h2>
                        <p className="mt-1 text-sm text-[#8b7b6e]">
                            Identitas toko yang ditampilkan di halaman kasir dan struk.
                        </p>
                    </div>
                </div>
                <div className="grid gap-4 sm:grid-cols-2">
                    <label className="block sm:col-span-2">
                        <span className="text-sm font-medium">Nama toko</span>
                        <input
                            required
                            maxLength={100}
                            value={values.storeName}
                            onChange={(event) => update('storeName', event.target.value)}
                            placeholder="Contoh: Toko Sumber Rezeki"
                            className={inputClassName}
                        />
                    </label>
                    <label className="block">
                        <span className="text-sm font-medium">Nomor telepon</span>
                        <input
                            type="tel"
                            value={values.phone}
                            onChange={(event) => update('phone', event.target.value)}
                            placeholder="08xx xxxx xxxx"
                            className={inputClassName}
                        />
                    </label>
                    <label className="block">
                        <span className="text-sm font-medium">Alamat toko</span>
                        <input
                            value={values.address}
                            onChange={(event) => update('address', event.target.value)}
                            placeholder="Alamat toko"
                            className={inputClassName}
                        />
                    </label>
                    <label className="block sm:col-span-2">
                        <span className="flex items-center gap-2 text-sm font-medium">
                            <ReceiptText size={15} /> Pesan di struk
                        </span>
                        <input
                            value={values.receiptFooter}
                            onChange={(event) => update('receiptFooter', event.target.value)}
                            placeholder="Terima kasih sudah berbelanja."
                            className={inputClassName}
                        />
                    </label>
                </div>
            </section>

            <section className="rounded-2xl border border-[#eee7e1] bg-white p-5 sm:p-7">
                <div className="mb-5">
                    <h2 className="text-lg font-semibold">Tampilan POS</h2>
                    <p className="mt-1 text-sm text-[#8b7b6e]">
                        Pilih informasi yang perlu ditampilkan pada detail pesanan kasir.
                    </p>
                </div>
                <div className="divide-y divide-[#f0eae5]">
                    <label className="flex items-center justify-between gap-4 py-4 first:pt-0">
                        <span>
                            <span className="block text-sm font-semibold">Jumlah meja</span>
                            <span className="mt-1 block text-xs leading-5 text-[#958579]">
                                Atur jumlah meja yang tersedia pada pilihan meja di POS.
                            </span>
                        </span>
                        <input
                            type="number"
                            min="1"
                            max="100"
                            value={values.tableCount}
                            onChange={(event) =>
                                update('tableCount', Math.min(100, Math.max(1, Number(event.target.value) || 1)))
                            }
                            className="h-10 w-24 rounded-lg border border-[#eae3dd] px-3 text-sm outline-none focus:border-orange-400 focus:ring-4 focus:ring-orange-100"
                        />
                    </label>
                    {posOptions.map((option) => (
                        <label
                            key={option.key}
                            className="flex cursor-pointer items-center justify-between gap-4 py-4 first:pt-0 last:pb-0"
                        >
                            <span>
                                <span className="block text-sm font-semibold">{option.label}</span>
                                <span className="mt-1 block text-xs leading-5 text-[#958579]">
                                    {option.description}
                                </span>
                            </span>
                            <input
                                type="checkbox"
                                checked={values[option.key]}
                                onChange={(event) => update(option.key, event.target.checked)}
                                className="size-5 shrink-0 rounded accent-orange-600"
                            />
                        </label>
                    ))}
                </div>
            </section>

            <SettingsSaveButton notice={notice} onSave={saveChanges} />
        </div>
    );
}
