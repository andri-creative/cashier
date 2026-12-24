export type PromotionScope = 'products' | 'categories' | 'minimum-spend';
export type PromotionAmountType = 'percent' | 'fixed';

export interface Promotion {
    id: number;
    name: string;
    scope: PromotionScope;
    amountType: PromotionAmountType;
    amount: number;
    minSpend: number;
    productIds: number[];
    categoryIds: string[];
    startsAt: string;
    endsAt: string;
    isActive: boolean;
}
