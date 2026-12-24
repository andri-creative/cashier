import { Tags } from 'lucide-react';

import type { Product, ProductCategoryRecord } from '@/features/pos/types';
import type { Promotion } from '@/features/promotions/types';

type PromotionValues = Omit<Promotion, 'id'>;
type PromotionTargetPickerProps = {
    values: PromotionValues;
    products: Product[];
    categories: ProductCategoryRecord[];
    update: <K extends keyof PromotionValues>(key: K, value: PromotionValues[K]) => void;
};

export default function PromotionTargetPicker({ values, products, categories, update }: PromotionTargetPickerProps) {
    return (
        <>
            {values.scope === 'products' && (
                <section className="rounded-2xl border border-[#eae3dd] bg-white p-5 shadow-sm sm:p-6">
                    <h2 className="flex items-center gap-2 text-sm font-semibold">
                        <Tags size={16} className="text-orange-700" /> Pilih produk
                    </h2>
                    <p className="mt-1 text-xs text-[#958579]">Pilih satu atau beberapa produk yang mendapat diskon.</p>
                    <div className="mt-4 grid gap-2 sm:grid-cols-2">
                        {products.map((product) => (
                            <label
                                key={product.id}
                                className="flex cursor-pointer items-center gap-3 rounded-xl border border-[#eee8e3] px-3 py-2.5 text-sm hover:bg-[#fcfbfa]"
                            >
                                <input
                                    type="checkbox"
                                    checked={values.productIds.includes(product.id)}
                                    onChange={(event) =>
                                        update(
                                            'productIds',
                                            event.target.checked
                                                ? [...values.productIds, product.id]
                                                : values.productIds.filter((id) => id !== product.id),
                                        )
                                    }
                                    className="size-4 rounded accent-orange-600"
                                />
                                <span className="min-w-0 flex-1 truncate">{product.name}</span>
                                <span className="text-xs text-[#958579]">{product.sku}</span>
                            </label>
                        ))}
                    </div>
                    {products.length === 0 && (
                        <p className="mt-4 text-sm text-[#958579]">Belum ada produk untuk dipilih.</p>
                    )}
                </section>
            )}

            {values.scope === 'categories' && (
                <section className="rounded-2xl border border-[#eae3dd] bg-white p-5 shadow-sm sm:p-6">
                    <h2 className="flex items-center gap-2 text-sm font-semibold">
                        <Tags size={16} className="text-orange-700" /> Pilih kategori
                    </h2>
                    <p className="mt-1 text-xs text-[#958579]">
                        Semua produk aktif dalam kategori terpilih mendapat diskon.
                    </p>
                    <div className="mt-4 grid gap-2 sm:grid-cols-2">
                        {categories.map((category) => (
                            <label
                                key={category.id}
                                className="flex cursor-pointer items-center gap-3 rounded-xl border border-[#eee8e3] px-3 py-2.5 text-sm hover:bg-[#fcfbfa]"
                            >
                                <input
                                    type="checkbox"
                                    checked={values.categoryIds.includes(category.id)}
                                    onChange={(event) =>
                                        update(
                                            'categoryIds',
                                            event.target.checked
                                                ? [...values.categoryIds, category.id]
                                                : values.categoryIds.filter((id) => id !== category.id),
                                        )
                                    }
                                    className="size-4 rounded accent-orange-600"
                                />
                                <span>{category.name}</span>
                            </label>
                        ))}
                    </div>
                    {categories.length === 0 && (
                        <p className="mt-4 text-sm text-[#958579]">Belum ada kategori aktif.</p>
                    )}
                </section>
            )}
        </>
    );
}
