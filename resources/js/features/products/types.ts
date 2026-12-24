import type { Product } from '@/features/pos/types';

export type ProductFormValues = Pick<
    Product,
    'name' | 'sku' | 'price' | 'stock' | 'description' | 'category' | 'image'
>;
