import type { Product } from '../pos/types';
import type { Promotion } from './types';

const storageKey = 'cashier-promotions';

export function getPromotions(): Promotion[] {
    if (typeof window === 'undefined') return [];
    try {
        return JSON.parse(window.localStorage.getItem(storageKey) ?? '[]') as Promotion[];
    } catch {
        return [];
    }
}

export function savePromotions(promotions: Promotion[]) {
    window.localStorage.setItem(storageKey, JSON.stringify(promotions));
}

export function isPromotionInDateRange(promotion: Promotion, now = new Date()) {
    if (!promotion.isActive) return false;
    const today = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`;
    return (!promotion.startsAt || promotion.startsAt <= today) && (!promotion.endsAt || promotion.endsAt >= today);
}

export function getProductPromotion(product: Product, promotions = getPromotions(), eligibleSpend = product.price) {
    return promotions
        .filter(
            (promotion) =>
                isPromotionInDateRange(promotion) &&
                ((promotion.scope === 'products' && promotion.productIds.includes(product.id)) ||
                    (promotion.scope === 'categories' && promotion.categoryIds.includes(product.category))) &&
                eligibleSpend >= promotion.minSpend,
        )
        .sort((a, b) => {
            const discountA = a.amountType === 'percent' ? (product.price * a.amount) / 100 : a.amount;
            const discountB = b.amountType === 'percent' ? (product.price * b.amount) / 100 : b.amount;
            return discountB - discountA;
        })[0];
}

export function getProductDiscount(product: Product, promotion?: Promotion) {
    if (!promotion) return 0;
    const discount = promotion.amountType === 'percent' ? (product.price * promotion.amount) / 100 : promotion.amount;
    return Math.min(product.price, Math.round(discount));
}

export function getOrderPromotionDiscount(subtotal: number, promotions = getPromotions()) {
    return promotions
        .filter(
            (promotion) =>
                promotion.scope === 'minimum-spend' &&
                subtotal >= promotion.minSpend &&
                isPromotionInDateRange(promotion),
        )
        .reduce((best, promotion) => {
            const amount = promotion.amountType === 'percent' ? (subtotal * promotion.amount) / 100 : promotion.amount;
            return Math.max(best, Math.min(subtotal, Math.round(amount)));
        }, 0);
}

export function getProductPromotionDiscount(product: Product, quantity: number, promotions = getPromotions()) {
    const thresholdPromotions = promotions.filter((promotion) => promotion.minSpend > 0);
    const promotion = getProductPromotion(product, thresholdPromotions, product.price * quantity);
    if (!promotion) return 0;
    return getProductDiscount(product, promotion) * quantity;
}
