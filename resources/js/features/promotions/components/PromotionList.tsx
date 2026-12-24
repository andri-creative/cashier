import { Link } from '@inertiajs/react';
import { BadgePercent, CalendarClock, Pencil } from 'lucide-react';

import { getCategories } from '@/features/products/category-storage';
import { getProducts } from '@/features/pos/lib/product-storage';
import { isPromotionInDateRange } from '@/features/promotions/promotion-storage';
import type { Promotion } from '@/features/promotions/types';

type PromotionListProps = { promotions: Promotion[]; onToggle: (id: number) => void };

function discountLabel(promotion: Promotion) {
    return promotion.amountType === 'percent'
        ? `${promotion.amount}%`
        : `Rp ${promotion.amount.toLocaleString('id-ID')}`;
}

function scopeLabel(promotion: Promotion) {
    if (promotion.scope === 'minimum-spend') return `Min. belanja Rp ${promotion.minSpend.toLocaleString('id-ID')}`;
    if (promotion.scope === 'products') {
        const names = getProducts()
            .filter((product) => promotion.productIds.includes(product.id))
            .map((product) => product.name);
        return names.length > 1 ? `${names[0]} +${names.length - 1} produk` : (names[0] ?? 'Produk terpilih');
    }
    const categories = getCategories()
        .filter((category) => promotion.categoryIds.includes(category.id))
        .map((category) => category.name);
    return categories.length > 1
        ? `${categories[0]} +${categories.length - 1} kategori`
        : (categories[0] ?? 'Kategori terpilih');
}

export default function PromotionList({ promotions, onToggle }: PromotionListProps) {
    const sortedPromotions = [...promotions].sort(
        (a, b) => Number(isPromotionInDateRange(b)) - Number(isPromotionInDateRange(a)),
    );
    const togglePromotion = onToggle;
    return (
        <section className="overflow-hidden rounded-2xl border border-[#eee7e1] bg-white">
            <div className="border-b border-[#f0eae5] px-5 py-4 sm:px-6">
                <h2 className="font-semibold">Daftar diskon dan promo</h2>
                <p className="mt-1 text-sm text-[#958579]">
                    Promo yang memenuhi syarat dihitung otomatis saat transaksi.
                </p>
            </div>
            <div className="overflow-x-auto">
                <table className="w-full min-w-[760px] border-collapse text-left">
                    <thead>
                        <tr className="border-b border-[#f0eae5] text-xs font-semibold uppercase tracking-wide text-[#958579]">
                            <th className="px-5 py-3">Promo</th>
                            <th className="px-3 py-3">Aturan</th>
                            <th className="px-3 py-3">Periode</th>
                            <th className="px-3 py-3">Status</th>
                            <th className="px-5 py-3 text-right">Aksi</th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-[#f2ede9]">
                        {sortedPromotions.map((promotion) => {
                            const active = isPromotionInDateRange(promotion);
                            return (
                                <tr key={promotion.id} className="text-sm">
                                    <td className="px-5 py-4">
                                        <p className="font-semibold">{promotion.name}</p>
                                        <p className="mt-1 text-xs text-[#958579]">
                                            Potongan {discountLabel(promotion)}
                                        </p>
                                    </td>
                                    <td className="px-3 py-4">
                                        <p className="text-[#59483c]">{scopeLabel(promotion)}</p>
                                        <p className="mt-1 text-xs text-[#958579]">
                                            {promotion.scope === 'minimum-spend' ? 'Promo transaksi' : 'Diskon produk'}
                                        </p>
                                    </td>
                                    <td className="px-3 py-4 text-xs text-[#75665a]">
                                        <span className="inline-flex items-center gap-1.5">
                                            <CalendarClock size={14} />
                                            {promotion.startsAt || 'Sekarang'} – {promotion.endsAt || 'Tanpa akhir'}
                                        </span>
                                    </td>
                                    <td className="px-3 py-4">
                                        <span
                                            className={`inline-flex rounded-full px-2.5 py-1 text-xs font-semibold ${active ? 'bg-emerald-50 text-emerald-800' : promotion.isActive ? 'bg-amber-50 text-amber-800' : 'bg-slate-100 text-slate-700'}`}
                                        >
                                            {active
                                                ? 'Aktif'
                                                : promotion.isActive
                                                  ? 'Terjadwal / berakhir'
                                                  : 'Nonaktif'}
                                        </span>
                                    </td>
                                    <td className="px-5 py-4">
                                        <div className="flex justify-end gap-2">
                                            <button
                                                type="button"
                                                onClick={() => togglePromotion(promotion.id)}
                                                className="h-9 rounded-lg border border-[#eae3dd] px-3 text-xs font-semibold text-[#75665a] hover:bg-[#fcfbfa]"
                                            >
                                                {promotion.isActive ? 'Nonaktifkan' : 'Aktifkan'}
                                            </button>
                                            <Link
                                                href={`/admin/promotions/form?id=${promotion.id}`}
                                                aria-label={`Edit promo ${promotion.name}`}
                                                title="Edit promo"
                                                className="inline-flex size-9 items-center justify-center rounded-lg border border-[#eae3dd] text-[#75665a] transition hover:border-orange-300 hover:bg-orange-50 hover:text-orange-700"
                                            >
                                                <Pencil size={16} />
                                            </Link>
                                        </div>
                                    </td>
                                </tr>
                            );
                        })}
                        {promotions.length === 0 && (
                            <tr>
                                <td colSpan={5} className="px-5 py-14 text-center">
                                    <span className="mx-auto flex size-11 items-center justify-center rounded-xl bg-orange-50 text-orange-700">
                                        <BadgePercent size={20} />
                                    </span>
                                    <p className="mt-3 text-sm font-semibold">Belum ada diskon atau promo</p>
                                    <p className="mt-1 text-xs text-[#958579]">
                                        Buat aturan pertama untuk mulai menawarkan potongan harga.
                                    </p>
                                </td>
                            </tr>
                        )}
                    </tbody>
                </table>
            </div>
        </section>
    );
}
