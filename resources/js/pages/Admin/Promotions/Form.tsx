import { useEffect, useState, type FormEvent } from 'react';
import { Head, Link, router, usePage } from '@inertiajs/react';
import { ArrowLeft, BadgePercent, CalendarDays, Check, CircleDollarSign, Package, Tags } from 'lucide-react';

import { getCategories } from '@/features/products/category-storage';
import PromotionTargetPicker from '@/features/promotions/components/PromotionTargetPicker';
import { getProducts } from '@/features/pos/lib/product-storage';
import { getPromotions, savePromotions } from '@/features/promotions/promotion-storage';
import type { Promotion, PromotionAmountType, PromotionScope } from '@/features/promotions/types';
import AdminLayout from '@/layouts/AdminLayout';

const inputClassName =
    'mt-2 h-11 w-full rounded-xl border border-[#e7e1dc] bg-white px-3.5 text-sm text-[#30251f] outline-none transition placeholder:text-[#aa9d92] focus:border-orange-500 focus:ring-4 focus:ring-orange-500/10';
const today = new Date();
const localToday = `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, '0')}-${String(today.getDate()).padStart(2, '0')}`;
const emptyPromotion: Omit<Promotion, 'id'> = {
    name: '',
    scope: 'products',
    amountType: 'percent',
    amount: 10,
    minSpend: 0,
    productIds: [],
    categoryIds: [],
    startsAt: localToday,
    endsAt: '',
    isActive: true,
};

export default function PromotionForm() {
    const { url } = usePage();
    const productId = Number(new URLSearchParams(url.split('?')[1] ?? '').get('id')) || null;
    const isEditing = Boolean(productId);
    const products = getProducts().filter((product) => !product.deletedAt);
    const categories = getCategories().filter((category) => category.isActive);
    const [values, setValues] = useState<Omit<Promotion, 'id'>>(emptyPromotion);
    const [promotions, setPromotions] = useState(getPromotions);
    const [formError, setFormError] = useState('');

    useEffect(() => {
        const storedPromotions = getPromotions();
        setPromotions(storedPromotions);
        const promotion = productId ? storedPromotions.find((item) => item.id === productId) : undefined;
        if (promotion) {
            const { id: _id, ...details } = promotion;
            setValues(details);
        } else {
            setValues(emptyPromotion);
        }
    }, [productId]);

    function update<K extends keyof Omit<Promotion, 'id'>>(key: K, value: Omit<Promotion, 'id'>[K]) {
        setValues((current) => ({ ...current, [key]: value }));
    }

    function submit(event: FormEvent<HTMLFormElement>) {
        event.preventDefault();
        if (values.scope === 'products' && values.productIds.length === 0) {
            setFormError('Pilih minimal satu produk untuk promo ini.');
            return;
        }
        if (values.scope === 'categories' && values.categoryIds.length === 0) {
            setFormError('Pilih minimal satu kategori untuk promo ini.');
            return;
        }
        setFormError('');
        const nextPromotion: Promotion = {
            ...values,
            id: productId ?? Math.max(0, ...promotions.map((promotion) => promotion.id)) + 1,
        };
        const nextPromotions = productId
            ? promotions.map((promotion) => (promotion.id === productId ? nextPromotion : promotion))
            : [...promotions, nextPromotion];
        savePromotions(nextPromotions);
        router.visit('/admin/promotions');
    }

    return (
        <>
            <Head title={`${isEditing ? 'Edit promo' : 'Buat promo'} | Admin`} />
            <AdminLayout>
                <main className="mx-auto max-w-6xl text-[#30251f]">
                    <div className="mb-6 flex items-center justify-between">
                        <Link
                            href="/admin/promotions"
                            className="inline-flex items-center gap-2 text-sm font-medium text-[#75665a] transition hover:text-orange-700"
                        >
                            <ArrowLeft size={16} /> Kembali ke diskon & promo
                        </Link>
                        <span className="hidden rounded-full border border-[#eae3dd] bg-white px-3 py-1.5 text-xs font-medium text-[#75665a] sm:inline-flex">
                            Manajemen promo
                        </span>
                    </div>
                    <header className="mb-7 rounded-2xl border border-[#eee7e1] bg-white px-5 py-5 shadow-sm sm:px-7 sm:py-6">
                        <div className="flex items-start gap-4">
                            <span className="flex size-11 shrink-0 items-center justify-center rounded-xl bg-orange-50 text-orange-700">
                                <BadgePercent size={20} />
                            </span>
                            <div>
                                <p className="text-xs font-semibold uppercase tracking-[0.13em] text-orange-700">
                                    Diskon & promo
                                </p>
                                <h1 className="mt-1 text-2xl font-semibold tracking-tight sm:text-[30px]">
                                    {isEditing ? 'Edit promo' : 'Buat promo'}
                                </h1>
                                <p className="mt-1.5 max-w-2xl text-sm leading-6 text-[#8b7b6e]">
                                    Atur nilai potongan, sasaran, dan masa berlaku promo untuk transaksi kasir.
                                </p>
                            </div>
                        </div>
                    </header>

                    <form onSubmit={submit}>
                        {formError && (
                            <p
                                role="alert"
                                className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700"
                            >
                                {formError}
                            </p>
                        )}
                        <div className="grid items-start gap-5 lg:grid-cols-[minmax(0,1fr)_340px] xl:gap-6">
                            <div className="space-y-5">
                                <section className="overflow-hidden rounded-2xl border border-[#eae3dd] bg-white shadow-sm">
                                    <div className="border-b border-[#f0eae5] bg-[#fdfcfb] px-5 py-4 sm:px-6">
                                        <h2 className="font-semibold">Informasi promo</h2>
                                        <p className="mt-1 text-xs text-[#958579]">
                                            Tentukan nama, bentuk potongan, dan aturan penerapannya.
                                        </p>
                                    </div>
                                    <div className="space-y-5 p-5 sm:p-6">
                                        <label className="block">
                                            <span className="text-[13px] font-semibold text-[#59483c]">
                                                Nama promo <span className="text-orange-600">*</span>
                                            </span>
                                            <input
                                                required
                                                maxLength={100}
                                                value={values.name}
                                                onChange={(event) => update('name', event.target.value)}
                                                placeholder="Contoh: Diskon sayur akhir pekan"
                                                className={inputClassName}
                                            />
                                        </label>
                                        <fieldset>
                                            <legend className="text-[13px] font-semibold text-[#59483c]">
                                                Terapkan promo untuk <span className="text-orange-600">*</span>
                                            </legend>
                                            <div className="mt-2 grid gap-3 sm:grid-cols-3">
                                                {(
                                                    [
                                                        {
                                                            value: 'products',
                                                            title: 'Produk tertentu',
                                                            detail: 'Pilih produk satu per satu',
                                                            icon: Package,
                                                        },
                                                        {
                                                            value: 'categories',
                                                            title: 'Kategori produk',
                                                            detail: 'Berlaku untuk kategori',
                                                            icon: Tags,
                                                        },
                                                        {
                                                            value: 'minimum-spend',
                                                            title: 'Transaksi',
                                                            detail: 'Dengan minimal belanja',
                                                            icon: CircleDollarSign,
                                                        },
                                                    ] as const
                                                ).map(({ value, title, detail, icon: Icon }) => {
                                                    const selected = values.scope === value;
                                                    return (
                                                        <button
                                                            key={value}
                                                            type="button"
                                                            aria-pressed={selected}
                                                            onClick={() => update('scope', value as PromotionScope)}
                                                            className={`flex min-h-20 h-full items-start gap-3 rounded-xl border p-3.5 text-left transition ${selected ? 'border-orange-500 bg-orange-50/70 ring-2 ring-orange-500/10' : 'border-[#eee8e3] hover:border-orange-200 hover:bg-[#fcfbfa]'}`}
                                                        >
                                                            <Icon
                                                                size={17}
                                                                className={`mt-0.5 shrink-0 ${selected ? 'text-orange-700' : 'text-[#958579]'}`}
                                                            />
                                                            <span>
                                                                <span className="block text-sm font-semibold">
                                                                    {title}
                                                                </span>
                                                                <span className="mt-1 block text-xs text-[#958579]">
                                                                    {detail}
                                                                </span>
                                                            </span>
                                                        </button>
                                                    );
                                                })}
                                            </div>
                                        </fieldset>
                                        <div className="grid gap-5 sm:grid-cols-2">
                                            <label className="block">
                                                <span className="text-[13px] font-semibold text-[#59483c]">
                                                    Bentuk potongan <span className="text-orange-600">*</span>
                                                </span>
                                                <select
                                                    value={values.amountType}
                                                    onChange={(event) =>
                                                        update('amountType', event.target.value as PromotionAmountType)
                                                    }
                                                    className={`${inputClassName} appearance-none`}
                                                >
                                                    <option value="percent">Persentase (%)</option>
                                                    <option value="fixed">Nominal (Rp)</option>
                                                </select>
                                            </label>
                                            <label className="block">
                                                <span className="text-[13px] font-semibold text-[#59483c]">
                                                    {values.amountType === 'percent' ? 'Diskon' : 'Potongan'}{' '}
                                                    <span className="text-orange-600">*</span>
                                                </span>
                                                <div className="relative">
                                                    <span className="absolute left-3.5 top-[22px] text-xs font-semibold text-[#958579]">
                                                        {values.amountType === 'percent' ? '%' : 'Rp'}
                                                    </span>
                                                    <input
                                                        required
                                                        type="number"
                                                        min="1"
                                                        max={values.amountType === 'percent' ? 100 : undefined}
                                                        step="1"
                                                        value={values.amount}
                                                        onChange={(event) =>
                                                            update('amount', Number(event.target.value))
                                                        }
                                                        className={`${inputClassName} ${values.amountType === 'percent' ? 'pl-9' : 'pl-10'}`}
                                                    />
                                                </div>
                                            </label>
                                            {values.scope !== 'categories' ? (
                                                <label className="block">
                                                    <span className="text-[13px] font-semibold text-[#59483c]">
                                                        {values.scope === 'products'
                                                            ? 'Minimal belanja produk terpilih'
                                                            : 'Minimal belanja transaksi'}{' '}
                                                        <span className="text-orange-600">*</span>
                                                    </span>
                                                    <div className="relative">
                                                        <span className="absolute left-3.5 top-[22px] text-xs font-semibold text-[#958579]">
                                                            Rp
                                                        </span>
                                                        <input
                                                            required
                                                            type="number"
                                                            min="1"
                                                            step="1000"
                                                            value={values.minSpend || ''}
                                                            onChange={(event) =>
                                                                update('minSpend', Number(event.target.value))
                                                            }
                                                            placeholder="100000"
                                                            className={`${inputClassName} pl-10`}
                                                        />
                                                    </div>
                                                    {values.scope === 'products' && (
                                                        <span className="mt-1.5 block text-xs leading-5 text-[#958579]">
                                                            Total belanja masing-masing produk terpilih harus mencapai
                                                            diskon aktif.
                                                        </span>
                                                    )}
                                                </label>
                                            ) : null}
                                        </div>
                                        <p className="text-xs leading-5 text-[#958579]">
                                            {values.amountType === 'percent'
                                                ? 'Masukkan persentase diskon (maksimal 100%).'
                                                : 'Masukkan nominal potongan dalam rupiah.'}
                                            {values.scope === 'products' &&
                                                ' Diskon dihitung dari total produk terpilih setelah syarat minimal tercapai.'}
                                            {values.scope === 'categories' &&
                                                ' Potongan diterapkan otomatis saat produk atau kategori terpilih ditambahkan ke transaksi.'}
                                        </p>
                                    </div>
                                </section>

                                <PromotionTargetPicker
                                    values={values}
                                    products={products}
                                    categories={categories}
                                    update={update}
                                />
                            </div>
                            <aside className="space-y-5">
                                <section className="overflow-hidden rounded-2xl border border-[#eae3dd] bg-white shadow-sm">
                                    <div className="flex items-start gap-3 border-b border-[#f0eae5] px-5 py-4">
                                        <span className="mt-0.5 flex size-9 items-center justify-center rounded-lg bg-[#fff3e9] text-orange-700">
                                            <CalendarDays size={17} />
                                        </span>
                                        <div>
                                            <h2 className="flex items-center gap-2 text-sm font-semibold">
                                                Masa berlaku & status
                                            </h2>
                                            <p className="mt-1 text-xs leading-5 text-[#958579]">
                                                Tentukan jadwal dan status promo.
                                            </p>
                                        </div>
                                    </div>
                                    <div className="space-y-5 p-5">
                                        <label className="block">
                                            <span className="text-[13px] font-semibold text-[#59483c]">Mulai</span>
                                            <input
                                                type="date"
                                                value={values.startsAt}
                                                onChange={(event) => update('startsAt', event.target.value)}
                                                className={inputClassName}
                                            />
                                        </label>
                                        <label className="block">
                                            <span className="text-[13px] font-semibold text-[#59483c]">
                                                Berakhir <span className="font-normal text-[#958579]">(opsional)</span>
                                            </span>
                                            <input
                                                type="date"
                                                min={values.startsAt || undefined}
                                                value={values.endsAt}
                                                onChange={(event) => update('endsAt', event.target.value)}
                                                className={inputClassName}
                                            />
                                        </label>
                                        <label className="flex cursor-pointer items-center justify-between gap-4 rounded-xl border border-[#eee8e3] bg-[#fcfbfa] px-4 py-3">
                                            <span>
                                                <span className="block text-sm font-semibold">Aktifkan promo</span>
                                                <span className="mt-0.5 block text-xs text-[#958579]">
                                                    Promo hanya berlaku pada tanggal yang ditentukan.
                                                </span>
                                            </span>
                                            <input
                                                type="checkbox"
                                                checked={values.isActive}
                                                onChange={(event) => update('isActive', event.target.checked)}
                                                className="size-4 rounded accent-emerald-600"
                                            />
                                        </label>
                                    </div>
                                </section>
                            </aside>
                        </div>

                        <footer className="mt-5 flex flex-col-reverse gap-3 rounded-xl border border-[#eae3dd] bg-white px-5 py-4 sm:flex-row sm:items-center sm:justify-between sm:px-6">
                            <p className="text-xs text-[#958579]">
                                <span className="text-orange-600">*</span> Wajib diisi
                            </p>
                            <div className="flex flex-col-reverse gap-2 sm:flex-row">
                                <Link
                                    href="/admin/promotions"
                                    className="inline-flex h-10 items-center justify-center rounded-lg border border-[#e7e1dc] bg-white px-4 text-sm font-semibold text-[#75665a] transition hover:bg-[#faf8f6]"
                                >
                                    Batal
                                </Link>
                                <button
                                    type="submit"
                                    className="inline-flex h-10 items-center justify-center gap-2 rounded-lg bg-orange-600 px-4 text-sm font-semibold text-white shadow-sm transition hover:bg-orange-700 focus:outline-none focus:ring-4 focus:ring-orange-500/20"
                                >
                                    <Check size={16} /> {isEditing ? 'Simpan perubahan' : 'Simpan promo'}
                                </button>
                            </div>
                        </footer>
                    </form>
                </main>
            </AdminLayout>
        </>
    );
}
