import { ArchiveRestore, BadgeCheck, CircleSlash, Pencil, Trash2 } from 'lucide-react';
import { Link } from '@inertiajs/react';

import { formatCurrency } from '@/features/pos/lib/currency';
import type { Product, ProductCategoryRecord } from '@/features/pos/types';

type ProductTableProps = {
    products: Product[];
    categories: ProductCategoryRecord[];
    showArchived: boolean;
    onRestore: (id: number) => void;
    onToggleStatus: (id: number) => void;
    onArchive: (id: number, name: string) => void;
};

export default function ProductTable({
    products,
    categories,
    showArchived,
    onRestore,
    onToggleStatus,
    onArchive,
}: ProductTableProps) {
    return (
        <div className="overflow-x-auto">
            <table className="w-full min-w-[860px] border-collapse text-left">
                <thead>
                    <tr className="border-y border-[#f0eae5] text-xs font-semibold uppercase tracking-wide text-[#958579]">
                        <th className="px-3 py-3 font-semibold">Produk</th>
                        <th className="px-3 py-3 font-semibold">Kategori</th>
                        <th className="px-3 py-3 font-semibold">Harga</th>
                        <th className="px-3 py-3 font-semibold">Stok</th>
                        <th className="px-3 py-3 font-semibold">{showArchived ? 'Waktu dihapus' : 'Status'}</th>
                        <th className="px-3 py-3 text-right font-semibold">Aksi</th>
                    </tr>
                </thead>
                <tbody className="divide-y divide-[#f2ede9]">
                    {products.map((product) => (
                        <tr key={product.id} className="text-sm">
                            <td className="px-3 py-3">
                                <div className="flex items-center gap-3">
                                    <img
                                        src={product.image || 'https://placehold.co/150'}
                                        alt=""
                                        width={44}
                                        height={44}
                                        className="size-11 shrink-0 rounded-lg object-cover"
                                    />
                                    <div className="min-w-0">
                                        <p className="font-semibold text-[#30251f]">{product.name}</p>
                                        {product.sku && (
                                            <p className="mt-0.5 text-xs text-[#958579]">SKU {product.sku}</p>
                                        )}
                                    </div>
                                </div>
                            </td>
                            <td className="px-3 py-3 text-[#75665a]">
                                {categories.find((category) => category.id === product.category)?.name ??
                                    product.category}
                            </td>
                            <td className="px-3 py-3 font-medium text-[#30251f]">{formatCurrency(product.price)}</td>
                            <td className="px-3 py-3 text-[#75665a]">{product.stock}</td>
                            <td className="px-3 py-3">
                                <span
                                    className={`inline-flex rounded-full px-2.5 py-1 text-xs font-semibold ${showArchived ? 'bg-slate-100 text-slate-700' : product.isActive === false ? 'bg-slate-100 text-slate-700' : 'bg-emerald-50 text-emerald-800'}`}
                                >
                                    {showArchived
                                        ? product.deletedAt
                                            ? new Date(product.deletedAt).toLocaleString('id-ID', {
                                                  dateStyle: 'medium',
                                                  timeStyle: 'short',
                                              })
                                            : '—'
                                        : product.isActive === false
                                          ? 'Tidak aktif'
                                          : 'Aktif'}
                                </span>
                                {!showArchived && product.isActive !== false && product.stock < 10 && (
                                    <p className="mt-1 text-[11px] text-amber-700">Stok menipis</p>
                                )}
                            </td>
                            <td className="px-3 py-3 text-right">
                                <div className="flex justify-end gap-2">
                                    {showArchived ? (
                                        <button
                                            type="button"
                                            onClick={() => onRestore(product.id)}
                                            aria-label={`Pulihkan ${product.name}`}
                                            title="Pulihkan produk"
                                            className="inline-flex size-9 items-center justify-center rounded-lg border border-[#eae3dd] text-[#75665a] transition hover:border-emerald-300 hover:bg-emerald-50 hover:text-emerald-700"
                                        >
                                            <ArchiveRestore size={16} />
                                        </button>
                                    ) : (
                                        <>
                                            <button
                                                type="button"
                                                onClick={() => onToggleStatus(product.id)}
                                                aria-label={`${product.isActive === false ? 'Aktifkan' : 'Nonaktifkan'} ${product.name}`}
                                                title={
                                                    product.isActive === false
                                                        ? 'Aktifkan produk'
                                                        : 'Nonaktifkan produk'
                                                }
                                                className={`inline-flex size-9 items-center justify-center rounded-lg border border-[#eae3dd] transition ${product.isActive === false ? 'text-[#75665a] hover:border-emerald-300 hover:bg-emerald-50 hover:text-emerald-700' : 'text-emerald-700 hover:border-slate-300 hover:bg-slate-50 hover:text-slate-700'}`}
                                            >
                                                {product.isActive === false ? (
                                                    <CircleSlash size={16} />
                                                ) : (
                                                    <BadgeCheck size={16} />
                                                )}
                                            </button>
                                            <Link
                                                href={`/admin/products/form?id=${product.id}`}
                                                aria-label={`Edit ${product.name}`}
                                                title="Edit produk"
                                                className="inline-flex size-9 items-center justify-center rounded-lg border border-[#eae3dd] text-[#75665a] transition hover:border-orange-300 hover:bg-orange-50 hover:text-orange-700"
                                            >
                                                <Pencil size={16} />
                                            </Link>
                                            <button
                                                type="button"
                                                onClick={() => onArchive(product.id, product.name)}
                                                aria-label={`Arsipkan ${product.name}`}
                                                title="Arsipkan produk"
                                                className="inline-flex size-9 items-center justify-center rounded-lg border border-[#eae3dd] text-[#75665a] transition hover:border-red-200 hover:bg-red-50 hover:text-red-700"
                                            >
                                                <Trash2 size={16} />
                                            </button>
                                        </>
                                    )}
                                </div>
                            </td>
                        </tr>
                    ))}
                    {products.length === 0 && (
                        <tr>
                            <td colSpan={6} className="px-3 py-12 text-center text-sm text-[#958579]">
                                {showArchived
                                    ? 'Belum ada riwayat produk yang dihapus.'
                                    : 'Produk tidak ditemukan. Coba kata kunci atau kategori lain.'}
                            </td>
                        </tr>
                    )}
                </tbody>
            </table>
        </div>
    );
}
