import type { Dispatch, SetStateAction } from 'react';

import type { ProductVariant } from '@/features/pos/types';

type ProductVariantsEditorProps = {
    hasVariants: boolean;
    setHasVariants: (enabled: boolean) => void;
    variants: ProductVariant[];
    setVariants: Dispatch<SetStateAction<ProductVariant[]>>;
};

export default function ProductVariantsEditor({
    hasVariants,
    setHasVariants,
    variants,
    setVariants,
}: ProductVariantsEditorProps) {
    return (
        <section className="overflow-hidden rounded-2xl border border-[#eae3dd] bg-white shadow-sm">
            <div className="flex flex-col gap-3 border-b border-[#f0eae5] bg-[#fdfcfb] px-5 py-4 sm:flex-row sm:items-center sm:justify-between sm:px-6">
                <div>
                    <h2 className="text-sm font-semibold">Varian produk</h2>
                    <p className="mt-1 max-w-sm text-xs leading-5 text-[#958579]">
                        Atur pilihan produk, harga jual, dan stok untuk setiap varian.
                    </p>
                </div>
                <label className="inline-flex shrink-0 cursor-pointer items-center gap-3 rounded-xl border border-[#eae3dd] bg-white px-3 py-2.5 text-xs font-semibold text-[#59483c] shadow-sm">
                    <input
                        type="checkbox"
                        checked={hasVariants}
                        onChange={(event) => {
                            const enabled = event.target.checked;
                            setHasVariants(enabled);
                            if (enabled && variants.length === 0) {
                                setVariants([{ name: '', price: 0, stock: 0 }]);
                            }
                        }}
                        className="peer sr-only"
                    />
                    <span>Varian</span>
                    <span
                        aria-hidden="true"
                        className="relative h-6 w-11 rounded-full bg-[#d8cec5] transition peer-checked:bg-orange-600 peer-focus-visible:ring-4 peer-focus-visible:ring-orange-200 after:absolute after:left-0.5 after:top-0.5 after:size-5 after:rounded-full after:bg-white after:shadow-sm after:transition-transform peer-checked:after:translate-x-5"
                    />
                    <span className={`min-w-7 text-right ${hasVariants ? 'text-orange-700' : 'text-[#958579]'}`}>
                        {hasVariants ? 'Aktif' : 'Mati'}
                    </span>
                </label>
            </div>
            {hasVariants ? (
                <div className="space-y-4 p-5 sm:p-6">
                    <div className="rounded-lg border border-[#f0e6dc] bg-[#fffaf6] px-3.5 py-3 text-xs leading-5 text-[#806d5e]">
                        <span className="font-semibold text-[#59483c]">Varian default</span>
                        <p className="mt-0.5">Varian pertama menentukan harga dan stok utama produk.</p>
                    </div>
                    <div className="space-y-3">
                        {variants.map((variant, index) => (
                            <div key={index} className="rounded-lg border border-[#f0eae5] bg-[#fcfbfa] p-3.5">
                                <div className="mb-3 flex items-center justify-between">
                                    <span className="text-xs font-semibold text-[#59483c]">
                                        Varian {index + 1}
                                        {index === 0 ? ' · Default' : ''}
                                    </span>
                                    <div className="flex items-center gap-2">
                                        <label className="inline-flex cursor-pointer items-center gap-1.5 text-xs font-medium text-[#75665a]">
                                            <input
                                                type="checkbox"
                                                checked={variant.isActive !== false}
                                                onChange={(event) =>
                                                    setVariants((current) =>
                                                        current.map((item, itemIndex) =>
                                                            itemIndex === index
                                                                ? {
                                                                      ...item,
                                                                      isActive: event.target.checked,
                                                                  }
                                                                : item,
                                                        ),
                                                    )
                                                }
                                                className="size-3.5 rounded border-[#d8cec5] accent-emerald-600 focus:ring-emerald-500"
                                            />
                                            Aktif
                                        </label>
                                        <button
                                            type="button"
                                            disabled={variants.length === 1}
                                            onClick={() =>
                                                setVariants((current) =>
                                                    current.filter((_, itemIndex) => itemIndex !== index),
                                                )
                                            }
                                            aria-label={`Hapus varian ${variant.name || index + 1}`}
                                            className="rounded-md px-2 py-1 text-xs font-medium text-[#9a887a] transition hover:bg-red-50 hover:text-red-600 disabled:cursor-not-allowed disabled:opacity-30"
                                        >
                                            Hapus
                                        </button>
                                    </div>
                                </div>
                                <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-1">
                                    <label className="block sm:col-span-2">
                                        <span className="mb-1.5 block text-xs font-medium text-[#8b7b6e]">
                                            Nama varian
                                        </span>
                                        <input
                                            required
                                            value={variant.name}
                                            onChange={(event) =>
                                                setVariants((current) =>
                                                    current.map((item, itemIndex) =>
                                                        itemIndex === index
                                                            ? {
                                                                  ...item,
                                                                  name: event.target.value,
                                                              }
                                                            : item,
                                                    ),
                                                )
                                            }
                                            placeholder="Contoh: Reguler / Large"
                                            className="h-10 w-full rounded-lg border border-[#e7e1dc] bg-white px-3 text-sm outline-none transition placeholder:text-[#aa9d92] focus:border-orange-500 focus:ring-4 focus:ring-orange-500/10"
                                        />
                                    </label>
                                    <label className="block">
                                        <span className="mb-1.5 block text-xs font-medium text-[#8b7b6e]">
                                            Harga jual
                                        </span>
                                        <div className="relative">
                                            <span className="absolute left-3 top-1/2 -translate-y-1/2 text-xs font-medium text-[#958579]">
                                                Rp
                                            </span>
                                            <input
                                                required
                                                type="number"
                                                min="0"
                                                step="500"
                                                value={variant.price || ''}
                                                onChange={(event) =>
                                                    setVariants((current) =>
                                                        current.map((item, itemIndex) =>
                                                            itemIndex === index
                                                                ? {
                                                                      ...item,
                                                                      price: Number(event.target.value),
                                                                  }
                                                                : item,
                                                        ),
                                                    )
                                                }
                                                placeholder="0"
                                                className="h-10 w-full rounded-lg border border-[#e7e1dc] bg-white pl-9 pr-3 text-sm outline-none transition placeholder:text-[#aa9d92] focus:border-orange-500 focus:ring-4 focus:ring-orange-500/10"
                                            />
                                        </div>
                                    </label>
                                    <label className="block">
                                        <span className="mb-1.5 block text-xs font-medium text-[#8b7b6e]">
                                            Stok tersedia
                                        </span>
                                        <input
                                            required
                                            type="number"
                                            min="0"
                                            step="1"
                                            value={variant.stock}
                                            onChange={(event) =>
                                                setVariants((current) =>
                                                    current.map((item, itemIndex) =>
                                                        itemIndex === index
                                                            ? {
                                                                  ...item,
                                                                  stock: Number(event.target.value),
                                                              }
                                                            : item,
                                                    ),
                                                )
                                            }
                                            className="h-10 w-full rounded-lg border border-[#e7e1dc] bg-white px-3 text-sm outline-none focus:border-orange-500 focus:ring-4 focus:ring-orange-500/10"
                                        />
                                    </label>
                                </div>
                            </div>
                        ))}
                    </div>
                    <button
                        type="button"
                        onClick={() => setVariants((current) => [...current, { name: '', price: 0, stock: 0 }])}
                        className="inline-flex h-10 w-full items-center justify-center rounded-lg border border-dashed border-[#d8cec5] bg-white px-3 text-xs font-semibold text-[#75665a] transition hover:border-orange-400 hover:bg-orange-50/40 hover:text-orange-700"
                    >
                        + Tambah varian
                    </button>
                </div>
            ) : (
                <div className="px-5 py-4 text-xs leading-5 text-[#8b7b6e]">
                    Aktifkan opsi di atas untuk mengatur pilihan produk, harga, dan stok.
                </div>
            )}
        </section>
    );
}
