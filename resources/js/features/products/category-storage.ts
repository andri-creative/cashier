import type { ProductCategoryRecord } from '../pos/types';

const storageKey = 'cashier-categories';

const defaultCategories: ProductCategoryRecord[] = [
    { id: 'coffee', name: 'Kopi', isActive: true },
    { id: 'non-coffee', name: 'Non-kopi', isActive: true },
    { id: 'food', name: 'Makanan', isActive: true },
    { id: 'other', name: 'Lainnya', isActive: true },
];

export function getCategories(): ProductCategoryRecord[] {
    if (typeof window === 'undefined') return defaultCategories;

    const storedCategories = window.localStorage.getItem(storageKey);
    if (!storedCategories) return defaultCategories;

    try {
        return JSON.parse(storedCategories) as ProductCategoryRecord[];
    } catch {
        return defaultCategories;
    }
}

export function saveCategories(categories: ProductCategoryRecord[]) {
    window.localStorage.setItem(storageKey, JSON.stringify(categories));
}
