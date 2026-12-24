export type ProductCategory = string;

export interface ProductCategoryRecord {
    id: ProductCategory;
    name: string;
    isActive: boolean;
}

export interface ProductVariant {
    name: string;
    price: number;
    stock: number;
    isActive?: boolean;
}

export interface Product {
    id: number;
    name: string;
    sku: string;
    price: number;
    originalPrice?: number;
    stock: number;
    description: string;
    category: ProductCategory;
    image?: string;
    isActive?: boolean;
    promotionLabel?: string;
    promotionHint?: string;
    variants?: ProductVariant[];
    deletedAt?: string;
}

export interface OrderItem {
    product: Product;
    quantity: number;
}
