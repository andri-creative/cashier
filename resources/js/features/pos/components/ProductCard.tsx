import { Plus } from 'lucide-react';

import { formatCurrency } from '../lib/currency';
import type { Product } from '../types';

interface ProductCardProps {
    product: Product;
    quantity: number;
    onAdd: (product: Product) => void;
    accentIndex: number;
}

const accents = [
    'from-orange-100 via-orange-50 to-amber-50 text-orange-600',
    'from-rose-100 via-orange-50 to-yellow-50 text-rose-600',
    'from-amber-100 via-yellow-50 to-orange-50 text-amber-700',
    'from-lime-100 via-emerald-50 to-yellow-50 text-emerald-700',
];

export default function ProductCard({ product, quantity, onAdd, accentIndex }: ProductCardProps) {
    const isOutOfStock = product.stock <= quantity;
    const discountPercent = product.originalPrice
        ? Math.round(((product.originalPrice - product.price) / product.originalPrice) * 100)
        : 0;

    return (
        <button
            type="button"
            disabled={isOutOfStock}
            aria-label={`Tambah ${product.name} ke pesanan`}
            onClick={() => onAdd(product)}
            className={`group block w-full overflow-hidden rounded-2xl border border-[#eee7e1] bg-white text-left transition duration-200 hover:-translate-y-0.5 hover:border-orange-200 hover:shadow-[0_14px_36px_-24px_rgba(124,45,18,0.4)] focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-orange-200 disabled:cursor-not-allowed disabled:opacity-60 disabled:hover:translate-y-0 disabled:hover:shadow-none ${quantity > 0 ? 'border-b-4 border-b-orange-600' : ''}`}
        >
            <div
                className={`shrink-0 overflow-hidden bg-gradient-to-br ${accents[accentIndex % accents.length]}`}
                style={{ position: 'relative', height: 150, minHeight: 150 }}
            >
                {discountPercent > 0 && (
                    <span className="absolute left-3 top-3 z-10 rounded-full bg-red-600 px-2.5 py-1 text-[11px] font-bold text-white shadow-sm">
                        {product.promotionLabel ?? `-${discountPercent}%`}
                    </span>
                )}
                {product.promotionHint && discountPercent === 0 && (
                    <span className="absolute left-3 top-3 z-10 rounded-full bg-orange-600 px-2.5 py-1 text-[11px] font-bold text-white shadow-sm">
                        {product.promotionHint}
                    </span>
                )}
                <img
                    src={product.image || 'https://placehold.co/150'}
                    alt={product.name}
                    width={150}
                    height={150}
                    className="block object-cover"
                    style={{
                        position: 'absolute',
                        top: 0,
                        right: 0,
                        bottom: 0,
                        left: 0,
                        width: '100%',
                        height: '100%',
                    }}
                />
                {quantity > 0 && (
                    <span
                        aria-label={`${quantity} item di pesanan`}
                        className="absolute right-3 top-3 flex size-7 items-center justify-center rounded-full bg-[#2b211b] text-xs font-semibold text-white"
                    >
                        {quantity}
                    </span>
                )}
            </div>

            <div className="p-4 md:p-2 xl:p-4">
                <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0">
                        <p className="truncate text-sm font-semibold text-[#30251f] md:text-[11px] xl:text-sm">
                            {product.name}
                        </p>
                        <p className="mt-1 line-clamp-2 min-h-8 text-xs leading-4 text-[#958579] md:min-h-7 md:text-[10px] md:leading-3 xl:min-h-8 xl:text-xs xl:leading-4">
                            {product.description}
                        </p>
                    </div>
                </div>

                <div className="mt-4 flex items-end justify-between gap-2 md:mt-2 md:gap-1 xl:mt-4 xl:gap-2">
                    <div className="min-w-0 flex-1">
                        <div className="flex flex-nowrap items-baseline gap-x-1 whitespace-nowrap">
                            <p className="text-base font-bold tracking-tight text-[#30251f] md:text-xs xl:text-[13px]">
                                {formatCurrency(product.price)}
                            </p>
                            {product.originalPrice && discountPercent > 0 && (
                                <p className="text-[10px] text-[#9b8d82] line-through md:text-[9px] xl:text-[10px]">
                                    {formatCurrency(product.originalPrice)}
                                </p>
                            )}
                        </div>
                        <p className="mt-1 text-[11px] text-[#9b8d82] md:text-[9px] xl:text-[11px]">
                            Stok {product.stock}
                        </p>
                    </div>
                    <span
                        aria-hidden="true"
                        className="flex size-9 shrink-0 items-center justify-center rounded-xl bg-orange-600 text-white shadow-sm shadow-orange-600/15 transition group-hover:bg-orange-700 md:size-7 md:rounded-lg xl:size-9 xl:rounded-xl"
                    >
                        <Plus size={18} className="md:h-4 md:w-4 xl:h-[18px] xl:w-[18px]" />
                    </span>
                </div>
            </div>
        </button>
    );
}
