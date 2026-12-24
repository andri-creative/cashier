import type { ProductCategory } from '../pos/types';

export const productCategories: { value: ProductCategory; label: string }[] = [
    { value: 'coffee', label: 'Kopi' },
    { value: 'non-coffee', label: 'Non-kopi' },
    { value: 'food', label: 'Makanan' },
    { value: 'other', label: 'Lainnya' },
];

export const productCategoryLabels = Object.fromEntries(
    productCategories.map(({ value, label }) => [value, label]),
) as Record<ProductCategory, string>;
