import { Pencil, Search, Tags } from 'lucide-react';

import type { Product, ProductCategoryRecord } from '@/features/pos/types';

const inputClassName =
    'h-10 w-full rounded-xl border border-[#eae3dd] bg-white px-3 text-sm text-[#30251f] outline-none transition placeholder:text-[#a89a8e] focus:border-orange-400 focus:ring-4 focus:ring-orange-100';

type CategoryListProps = {
    filteredCategories: ProductCategoryRecord[];
    products: Product[];
    search: string;
    setSearch: (search: string) => void;
    editCategory: (category: ProductCategoryRecord) => void;
    toggleCategory: (id: string) => void;
};

export default function CategoryList({
    filteredCategories,
    products,
    search,
    setSearch,
    editCategory,
    toggleCategory,
}: CategoryListProps) {
    return (
        <section className="rounded-2xl border border-[#eee7e1] bg-white p-4 sm:p-6">
            <div className="mb-5 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                <div>
                    <h2 className="font-semibold">Daftar kategori</h2>
                    <p className="mt-1 text-sm text-[#958579]">{filteredCategories.length} kategori</p>
                </div>
                <label className="relative block sm:w-72">
                    <Search
                        size={17}
                        className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-[#a39386]"
                    />
                    <input
                        type="search"
                        value={search}
                        onChange={(event) => setSearch(event.target.value)}
                        placeholder="Cari kategori..."
                        aria-label="Cari kategori"
                        className={`${inputClassName} pl-10`}
                    />
                </label>
            </div>
            <div className="overflow-x-auto">
                <table className="w-full min-w-[650px] border-collapse text-left">
                    <thead>
                        <tr className="border-y border-[#f0eae5] text-xs font-semibold uppercase tracking-wide text-[#958579]">
                            <th className="px-3 py-3">Kategori</th>
                            <th className="px-3 py-3">Kode</th>
                            <th className="px-3 py-3">Jumlah produk</th>
                            <th className="px-3 py-3">Status</th>
                            <th className="px-3 py-3 text-right">Aksi</th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-[#f2ede9]">
                        {filteredCategories.map((category) => {
                            const productCount = products.filter(
                                (product) => product.category === category.id && !product.deletedAt,
                            ).length;
                            return (
                                <tr key={category.id} className="text-sm">
                                    <td className="px-3 py-3.5">
                                        <div className="flex items-center gap-3">
                                            <span className="flex size-10 items-center justify-center rounded-xl bg-[#fff0e4] text-orange-700">
                                                <Tags size={17} />
                                            </span>
                                            <span className="font-semibold">{category.name}</span>
                                        </div>
                                    </td>
                                    <td className="px-3 py-3.5 font-mono text-xs text-[#75665a]">{category.id}</td>
                                    <td className="px-3 py-3.5 text-[#75665a]">{productCount} produk</td>
                                    <td className="px-3 py-3.5">
                                        <span
                                            className={`inline-flex rounded-full px-2.5 py-1 text-xs font-semibold ${category.isActive ? 'bg-emerald-50 text-emerald-800' : 'bg-slate-100 text-slate-700'}`}
                                        >
                                            {category.isActive ? 'Aktif' : 'Tidak aktif'}
                                        </span>
                                    </td>
                                    <td className="px-3 py-3.5">
                                        <div className="flex justify-end gap-2">
                                            <button
                                                type="button"
                                                onClick={() => editCategory(category)}
                                                aria-label={`Edit ${category.name}`}
                                                title="Edit kategori"
                                                className="inline-flex size-9 items-center justify-center rounded-lg border border-[#eae3dd] text-[#75665a] transition hover:border-orange-300 hover:bg-orange-50 hover:text-orange-700"
                                            >
                                                <Pencil size={16} />
                                            </button>
                                            <button
                                                type="button"
                                                onClick={() => toggleCategory(category.id)}
                                                aria-label={`${category.isActive ? 'Nonaktifkan' : 'Aktifkan'} ${category.name}`}
                                                title={category.isActive ? 'Nonaktifkan kategori' : 'Aktifkan kategori'}
                                                className="rounded-lg border border-[#eae3dd] px-3 text-xs font-semibold text-[#75665a] hover:bg-[#fcfbfa]"
                                            >
                                                {category.isActive ? 'Nonaktifkan' : 'Aktifkan'}
                                            </button>
                                        </div>
                                    </td>
                                </tr>
                            );
                        })}
                        {filteredCategories.length === 0 && (
                            <tr>
                                <td colSpan={5} className="px-3 py-12 text-center text-sm text-[#958579]">
                                    Kategori tidak ditemukan.
                                </td>
                            </tr>
                        )}
                    </tbody>
                </table>
            </div>
        </section>
    );
}
