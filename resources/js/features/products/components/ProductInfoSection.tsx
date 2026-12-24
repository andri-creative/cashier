import { Boxes, ImagePlus, X } from 'lucide-react';

import ProductCategorySelect from '@/features/selects/ProductCategorySelect';
import type { ProductFormValues } from '@/features/products/types';
import FieldLabel from '@/features/products/components/FieldLabel';

const inputClassName =
    'mt-2 h-11 w-full rounded-lg border border-[#e7e1dc] bg-white px-3.5 text-sm text-[#30251f] outline-none transition placeholder:text-[#aa9d92] hover:border-[#d8cec5] focus:border-orange-500 focus:ring-4 focus:ring-orange-500/10';

type ProductInfoSectionProps = {
    values: ProductFormValues;
    update: <K extends keyof ProductFormValues>(key: K, value: ProductFormValues[K]) => void;
    isActive: boolean;
    setIsActive: (value: boolean) => void;
    hasSku: boolean;
    setHasSku: (value: boolean) => void;
    handleImageChange: (file?: File) => void;
};

export default function ProductInfoSection({
    values,
    update,
    isActive,
    setIsActive,
    hasSku,
    setHasSku,
    handleImageChange,
}: ProductInfoSectionProps) {
    return (
        <section className="overflow-hidden rounded-2xl border border-[#eae3dd] bg-white shadow-sm">
            <div className="flex items-start gap-3 border-b border-[#f0eae5] bg-[#fdfcfb] px-5 py-4 sm:px-6">
                <span className="mt-0.5 flex size-9 items-center justify-center rounded-lg bg-[#fff3e9] text-orange-700">
                    <Boxes size={17} />
                </span>
                <div>
                    <h2 className="text-sm font-semibold">Informasi produk</h2>
                    <p className="mt-1 text-xs leading-5 text-[#958579]">
                        Detail dasar yang dikenali pelanggan dan tim toko.
                    </p>
                </div>
            </div>

            <div className="space-y-5 p-5 sm:p-6">
                <div className="grid gap-5 sm:grid-cols-[minmax(0,1.4fr)_minmax(200px,0.8fr)]">
                    <label className="block">
                        <FieldLabel>
                            Nama produk <span className="text-orange-600">*</span>
                        </FieldLabel>
                        <input
                            required
                            maxLength={120}
                            value={values.name}
                            onChange={(event) => update('name', event.target.value)}
                            placeholder="Contoh: Kopi Susu Gula Aren"
                            className={inputClassName}
                        />
                    </label>
                    <label className="block">
                        <FieldLabel>
                            Kategori <span className="text-orange-600">*</span>
                        </FieldLabel>
                        <ProductCategorySelect
                            value={values.category}
                            onChange={(category) => {
                                if (category !== 'all') update('category', category);
                            }}
                            ariaLabel="Kategori produk"
                            className={inputClassName}
                        />
                    </label>
                </div>

                <label className="flex cursor-pointer items-center justify-between gap-4 rounded-xl border border-[#eee8e3] bg-[#fcfbfa] px-4 py-3">
                    <span>
                        <span className="block text-sm font-semibold text-[#59483c]">Status produk</span>
                        <span className="mt-0.5 block text-xs text-[#958579]">
                            {isActive ? 'Produk tersedia untuk dijual.' : 'Produk disembunyikan dari kasir.'}
                        </span>
                    </span>
                    <input
                        type="checkbox"
                        checked={isActive}
                        onChange={(event) => setIsActive(event.target.checked)}
                        className="peer sr-only"
                    />
                    <span
                        aria-hidden="true"
                        className="relative h-6 w-11 shrink-0 rounded-full bg-[#d8cec5] transition peer-checked:bg-emerald-600 peer-focus-visible:ring-4 peer-focus-visible:ring-emerald-200 after:absolute after:left-0.5 after:top-0.5 after:size-5 after:rounded-full after:bg-white after:shadow-sm after:transition-transform peer-checked:after:translate-x-5"
                    />
                </label>

                <div
                    className={`rounded-xl border px-4 py-3.5 transition-colors ${hasSku ? 'border-orange-200 bg-orange-50/40' : 'border-[#eee8e3] bg-[#fcfbfa]'}`}
                >
                    <label className="flex cursor-pointer items-start gap-3">
                        <input
                            type="checkbox"
                            checked={hasSku}
                            onChange={(event) => {
                                const enabled = event.target.checked;
                                setHasSku(enabled);
                                if (!enabled) update('sku', '');
                            }}
                            className="mt-0.5 size-4 shrink-0 rounded border-[#d8cec5] accent-orange-600 focus:ring-orange-500"
                        />
                        <span className="min-w-0">
                            <span className="block text-sm font-semibold text-[#59483c]">Gunakan kode SKU</span>
                            <span className="mt-0.5 block text-xs leading-5 text-[#958579]">
                                Opsional. Untuk kode barang atau pencarian internal.
                            </span>
                        </span>
                    </label>
                    {hasSku && (
                        <label className="mt-3 block border-t border-orange-100 pt-3">
                            <FieldLabel>Kode SKU</FieldLabel>
                            <input
                                maxLength={40}
                                value={values.sku}
                                onChange={(event) => update('sku', event.target.value)}
                                placeholder="Contoh: KPG-009"
                                className={`${inputClassName} font-mono`}
                            />
                        </label>
                    )}
                </div>

                <div className="border-t border-[#f0eae5] pt-5">
                    <FieldLabel>
                        Foto produk <span className="font-normal text-[#958579]">(opsional)</span>
                    </FieldLabel>
                    <div className="mt-2 flex flex-col gap-4 rounded-xl border border-dashed border-[#d8cec5] bg-[#fcfbfa] p-4 sm:flex-row sm:items-center">
                        <div className="flex size-28 shrink-0 items-center justify-center overflow-hidden rounded-xl border border-[#eae3dd] bg-white">
                            {values.image ? (
                                <img src={values.image} alt="Preview foto produk" className="size-full object-cover" />
                            ) : (
                                <ImagePlus size={24} className="text-[#b5a79a]" />
                            )}
                        </div>
                        <div className="min-w-0 flex-1">
                            <label className="inline-flex h-9 cursor-pointer items-center gap-2 rounded-lg border border-[#e7e1dc] bg-white px-3 text-xs font-semibold text-[#59483c] transition hover:border-orange-300 hover:text-orange-700">
                                <ImagePlus size={15} /> Pilih foto
                                <input
                                    type="file"
                                    accept="image/*"
                                    className="sr-only"
                                    onChange={(event) => handleImageChange(event.target.files?.[0])}
                                />
                            </label>
                            <p className="mt-2 text-xs leading-5 text-[#958579]">
                                Pilih gambar produk untuk ditampilkan di katalog dan layar kasir.
                            </p>
                        </div>
                        {values.image && (
                            <button
                                type="button"
                                onClick={() => update('image', '')}
                                className="inline-flex h-9 shrink-0 items-center justify-center gap-1.5 rounded-lg px-2 text-xs font-medium text-[#8b7b6e] hover:bg-red-50 hover:text-red-600"
                            >
                                <X size={14} /> Hapus foto
                            </button>
                        )}
                    </div>
                </div>

                <label className="block">
                    <FieldLabel>
                        Deskripsi <span className="font-normal text-[#958579]">(opsional)</span>
                    </FieldLabel>
                    <textarea
                        rows={5}
                        maxLength={500}
                        value={values.description}
                        onChange={(event) => update('description', event.target.value)}
                        placeholder="Jelaskan bahan, rasa, atau detail produk lainnya."
                        className="mt-2 w-full resize-y rounded-lg border border-[#e7e1dc] bg-white px-3.5 py-3 text-sm leading-6 text-[#30251f] outline-none transition placeholder:text-[#aa9d92] hover:border-[#d8cec5] focus:border-orange-500 focus:ring-4 focus:ring-orange-500/10"
                    />
                    <span className="mt-1.5 block text-right text-xs text-[#a39386]">Maksimal 500 karakter</span>
                </label>
            </div>
        </section>
    );
}
