import { products as sampleProducts } from '../mocks/products';
import type { Product } from '../types';

const storageKey = 'cashier-products';

export function getProducts(): Product[] {
    if (typeof window === 'undefined') return sampleProducts;

    const savedProducts = window.localStorage.getItem(storageKey);
    if (!savedProducts) return sampleProducts;

    try {
        return JSON.parse(savedProducts) as Product[];
    } catch {
        return sampleProducts;
    }
}

export function saveProducts(products: Product[]) {
    window.localStorage.setItem(storageKey, JSON.stringify(products));
}

export function archiveProduct(productId: number) {
    saveProducts(
        getProducts().map((product) =>
            product.id === productId ? { ...product, deletedAt: new Date().toISOString() } : product,
        ),
    );
}

export function restoreProduct(productId: number) {
    saveProducts(
        getProducts().map((product) => {
            if (product.id !== productId) return product;
            const restoredProduct = { ...product };
            delete restoredProduct.deletedAt;
            return restoredProduct;
        }),
    );
}
