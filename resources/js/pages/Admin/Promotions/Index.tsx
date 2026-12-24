import { useEffect, useState } from 'react';
import { Head, Link } from '@inertiajs/react';
import { BadgePercent, Plus, ReceiptText, Tags } from 'lucide-react';

import PageHeader from '@/features/admin/components/PageHeader';
import PromotionList from '@/features/promotions/components/PromotionList';
import { getPromotions, isPromotionInDateRange, savePromotions } from '@/features/promotions/promotion-storage';
import AdminLayout from '@/layouts/AdminLayout';

export default function PromotionIndex() {
    const [promotions, setPromotions] = useState(getPromotions);
    useEffect(() => setPromotions(getPromotions()), []);

    function togglePromotion(promotionId: number) {
        const updated = promotions.map((promotion) =>
            promotion.id === promotionId ? { ...promotion, isActive: !promotion.isActive } : promotion,
        );
        savePromotions(updated);
        setPromotions(updated);
    }

    return (
        <>
            <Head title="Diskon & promo | Admin" />
            <AdminLayout>
                <main className="text-[#30251f]">
                    <PageHeader
                        section="Manajemen / Penjualan"
                        title="Diskon & promo"
                        description="Atur potongan harga produk dan promo berdasarkan minimal belanja."
                        actions={
                            <Link
                                href="/admin/promotions/form"
                                className="inline-flex h-10 w-fit items-center justify-center gap-2 rounded-xl bg-orange-600 px-4 text-sm font-semibold text-white shadow-sm transition hover:bg-orange-700 focus:outline-none focus:ring-4 focus:ring-orange-200"
                            >
                                <Plus size={17} /> Buat promo
                            </Link>
                        }
                    />

                    <div className="mb-5 grid gap-3 sm:grid-cols-3">
                        <div className="flex items-center gap-3 rounded-2xl border border-[#eee7e1] bg-white p-4">
                            <span className="flex size-10 items-center justify-center rounded-xl bg-orange-50 text-orange-700">
                                <BadgePercent size={19} />
                            </span>
                            <div>
                                <p className="text-xs text-[#958579]">Total aturan</p>
                                <p className="mt-0.5 text-lg font-semibold">{promotions.length}</p>
                            </div>
                        </div>
                        <div className="flex items-center gap-3 rounded-2xl border border-[#eee7e1] bg-white p-4">
                            <span className="flex size-10 items-center justify-center rounded-xl bg-emerald-50 text-emerald-700">
                                <Tags size={19} />
                            </span>
                            <div>
                                <p className="text-xs text-[#958579]">Sedang aktif</p>
                                <p className="mt-0.5 text-lg font-semibold">
                                    {promotions.filter((promotion) => isPromotionInDateRange(promotion)).length}
                                </p>
                            </div>
                        </div>
                        <div className="flex items-center gap-3 rounded-2xl border border-[#eee7e1] bg-white p-4">
                            <span className="flex size-10 items-center justify-center rounded-xl bg-blue-50 text-blue-700">
                                <ReceiptText size={19} />
                            </span>
                            <div>
                                <p className="text-xs text-[#958579]">Otomatis di kasir</p>
                                <p className="mt-0.5 text-sm font-semibold">Produk & transaksi</p>
                            </div>
                        </div>
                    </div>

                    <PromotionList promotions={promotions} onToggle={togglePromotion} />
                </main>
            </AdminLayout>
        </>
    );
}
