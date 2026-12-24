import { useEffect, useMemo, useState } from 'react';
import { Link, router } from '@inertiajs/react';
import { Boxes, LogOut, Search, Settings, Store } from 'lucide-react';

import OrderPanel from './OrderPanel';
import ProductCard from './ProductCard';
import PosSidebar from './PosSidebar';
import { getProducts } from '../lib/product-storage';
import { getCategories } from '../../products/category-storage';
import { getStoreSettings } from '../../settings/store-settings';
import { getPromotions, getProductDiscount, getProductPromotion } from '../../promotions/promotion-storage';
import { usePermissions } from '../../users/usePermissions';
import type { Promotion } from '../../promotions/types';
import type { OrderItem, Product, ProductCategory } from '../types';

export default function PosScreen() {
    const permissions = usePermissions();
    const [search, setSearch] = useState('');
    const [selectedCategory, setSelectedCategory] = useState<ProductCategory>('all');
    const [items, setItems] = useState<OrderItem[]>([]);
    const [products, setProducts] = useState(getProducts);
    const [categories] = useState(getCategories);
    const [promotions, setPromotions] = useState<Promotion[]>(getPromotions);
    const [storeSettings, setStoreSettings] = useState(getStoreSettings);
    const [todayLabel, setTodayLabel] = useState('');

    useEffect(() => {
        setProducts(getProducts());
        setPromotions(getPromotions());
        setStoreSettings(getStoreSettings());
        setTodayLabel(
            new Intl.DateTimeFormat('id-ID', {
                weekday: 'long',
                day: 'numeric',
                month: 'long',
                year: 'numeric',
            }).format(new Date()),
        );
    }, []);

    const filteredProducts = useMemo(() => {
        const query = search.trim().toLocaleLowerCase('id-ID');

        return products
            .filter((product) => {
                if (product.deletedAt || product.isActive === false) return false;
                if (!categories.some((category) => category.id === product.category && category.isActive)) return false;
                if (product.variants?.length && product.variants[0].isActive === false) return false;
                const matchesCategory = selectedCategory === 'all' || product.category === selectedCategory;
                const matchesSearch = `${product.name} ${product.sku}`.toLocaleLowerCase('id-ID').includes(query);

                return matchesCategory && matchesSearch;
            })
            .map((product) => {
                const promotion = getProductPromotion(product, promotions, Number.POSITIVE_INFINITY);
                if (!promotion) return product;
                if (promotion.minSpend > 0) {
                    return {
                        ...product,
                        promotionHint: `Promo ${promotion.amountType === 'percent' ? `${promotion.amount}%` : `Rp ${promotion.amount.toLocaleString('id-ID')}`} · min. Rp ${promotion.minSpend.toLocaleString('id-ID')}`,
                    };
                }
                const discount = getProductDiscount(product, promotion);
                const promotionLabel =
                    promotion.amountType === 'percent'
                        ? `-${promotion.amount}%`
                        : `-Rp ${discount.toLocaleString('id-ID')}`;
                return {
                    ...product,
                    originalPrice: product.price,
                    price: product.price - discount,
                    promotionLabel,
                };
            });
    }, [categories, products, promotions, search, selectedCategory]);

    function addProduct(product: Product) {
        setItems((current) => {
            const existing = current.find((item) => item.product.id === product.id);

            if (!existing) return [...current, { product, quantity: 1 }];

            if (existing.quantity >= product.stock) return current;

            return current.map((item) =>
                item.product.id === product.id ? { ...item, quantity: item.quantity + 1 } : item,
            );
        });
    }

    function removeProduct(product: Product) {
        setItems((current) =>
            current
                .map((item) => (item.product.id === product.id ? { ...item, quantity: item.quantity - 1 } : item))
                .filter((item) => item.quantity > 0),
        );
    }

    function deleteProduct(product: Product) {
        setItems((current) => current.filter((item) => item.product.id !== product.id));
    }

    return (
        <main className="min-h-screen bg-[#f8f7f5] text-[#30251f]">
            <PosSidebar
                selectedCategory={selectedCategory}
                onSelectCategory={(category) => {
                    setSelectedCategory(category);
                }}
            />
            <div className="md:pl-[72px]">
                <div className="mx-auto grid min-h-screen max-w-[1600px] md:grid-cols-[minmax(0,1fr)_280px] xl:grid-cols-[minmax(0,1fr)_370px]">
                    <div className="min-w-0">
                        <header className="sticky top-0 z-20 border-b border-[#eee8e2] bg-white/95 backdrop-blur">
                            <div className="flex flex-col gap-4 px-4 py-4 sm:px-6 md:flex-row md:items-center md:justify-between md:gap-6 md:px-7 lg:px-8">
                                <div className="flex items-center gap-3 md:hidden">
                                    <span className="flex size-10 items-center justify-center rounded-xl bg-orange-600 text-white shadow-sm shadow-orange-600/20">
                                        <Store size={19} />
                                    </span>
                                    <div>
                                        <p className="text-base font-bold tracking-tight">{storeSettings.storeName}</p>
                                        <p className="text-[11px] text-[#9b8d82]">Point of sale</p>
                                    </div>
                                    {permissions.includes('products.manage') && <Link
                                        href="/admin/products"
                                        aria-label="Manajemen produk"
                                        className="ml-auto flex size-10 items-center justify-center rounded-xl border border-[#eae3dd] bg-white text-[#75665a]"
                                    >
                                        <Boxes size={18} />
                                    </Link>}
                                    <Link
                                        href="/settings"
                                        aria-label="Pengaturan akun"
                                        className="flex size-10 items-center justify-center rounded-xl border border-[#eae3dd] bg-white text-[#75665a]"
                                    >
                                        <Settings size={18} />
                                    </Link>
                                    <button
                                        type="button"
                                        aria-label="Keluar"
                                        onClick={() => router.post('/logout')}
                                        className="flex size-10 items-center justify-center rounded-xl border border-[#eae3dd] bg-white text-[#75665a] hover:border-red-200 hover:bg-red-50 hover:text-red-600"
                                    >
                                        <LogOut size={18} />
                                    </button>
                                </div>

                                <div className="flex w-full flex-col gap-4 sm:flex-row sm:items-center md:min-w-0 md:flex-1 md:justify-between">
                                    <label className="relative block w-full md:max-w-xl">
                                        <Search
                                            size={18}
                                            className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-[#a39386]"
                                        />
                                        <input
                                            type="search"
                                            value={search}
                                            onChange={(event) => setSearch(event.target.value)}
                                            placeholder="Cari nama atau kode produk..."
                                            aria-label="Cari produk"
                                            className="h-11 w-full rounded-xl border border-[#eae3dd] bg-[#fcfbfa] pl-11 pr-4 text-sm outline-none transition placeholder:text-[#a89a8e] focus:border-orange-400 focus:bg-white focus:ring-4 focus:ring-orange-100"
                                        />
                                    </label>

                                    <div className="flex shrink-0 items-center justify-end gap-3">
                                        <div className="text-right">
                                            <p className="text-sm font-semibold text-[#30251f]">Admin Toko Utama</p>
                                            <p className="mt-0.5 text-xs capitalize text-[#958579]">
                                                {todayLabel || 'Hari ini'}
                                            </p>
                                        </div>
                                        <img
                                            src="/images/cashier-avatar.svg"
                                            alt="Foto profil Admin Toko Utama"
                                            className="size-10 shrink-0 rounded-full border-2 border-white object-cover shadow-sm ring-1 ring-orange-100"
                                        />
                                    </div>
                                </div>
                            </div>
                        </header>

                        <section className="min-w-0 px-4 py-5 sm:px-6 sm:py-7 lg:px-8">
                            <div className="mb-5 flex items-end justify-between gap-4 sm:mb-6">
                                <div>
                                    <p className="text-xs font-semibold uppercase tracking-[0.14em] text-orange-600">
                                        Menu toko
                                    </p>
                                    <h1 className="mt-1.5 text-xl font-semibold tracking-tight sm:text-2xl">
                                        Pilih produk
                                    </h1>
                                </div>
                                <p className="pb-0.5 text-xs text-[#958579] sm:text-sm">
                                    {filteredProducts.length} produk
                                </p>
                            </div>

                            {filteredProducts.length > 0 ? (
                                <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-4 md:grid-cols-4 md:gap-2 xl:grid-cols-5 xl:gap-4">
                                    {filteredProducts.map((product, index) => (
                                        <ProductCard
                                            key={product.id}
                                            product={product}
                                            quantity={
                                                items.find((item) => item.product.id === product.id)?.quantity ?? 0
                                            }
                                            onAdd={addProduct}
                                            accentIndex={index}
                                        />
                                    ))}
                                </div>
                            ) : (
                                <div className="rounded-2xl border border-dashed border-[#e5d9cf] bg-white px-6 py-14 text-center">
                                    <p className="text-sm font-semibold text-[#59483c]">Produk tidak ditemukan</p>
                                    <p className="mt-1 text-xs text-[#9b8d82]">
                                        Coba kata kunci atau kode produk yang lain.
                                    </p>
                                </div>
                            )}
                        </section>
                    </div>

                    <OrderPanel
                        items={items}
                        showCustomerName={storeSettings.showCustomerName}
                        showTableSelection={storeSettings.showTableSelection}
                        showPromoCode={storeSettings.showPromoCode}
                        showTakeaway={storeSettings.showTakeaway}
                        tableCount={storeSettings.tableCount}
                        cashEnabled={storeSettings.cashEnabled}
                        qrisEnabled={storeSettings.qrisEnabled}
                        onAdd={addProduct}
                        onRemove={removeProduct}
                        onDelete={deleteProduct}
                        onClear={() => setItems([])}
                    />
                </div>
            </div>
        </main>
    );
}
