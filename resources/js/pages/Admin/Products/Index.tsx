import { useEffect, useMemo, useState } from 'react';
import { Head, Link, usePage } from '@inertiajs/react';
import { Plus, Search, Trash2 } from 'lucide-react';

import ProductCategorySelect from '@/features/selects/ProductCategorySelect';
import PageHeader from '@/features/admin/components/PageHeader';
import ProductTable from '@/features/products/components/ProductTable';
import { archiveProduct, getProducts, restoreProduct, saveProducts } from '@/features/pos/lib/product-storage';
import { getCategories } from '@/features/products/category-storage';
import type { ProductCategory } from '@/features/pos/types';
import AdminLayout from '@/layouts/AdminLayout';

export default function ProductIndex() {
    const { url } = usePage();
    const showArchived = new URLSearchParams(url.split('?')[1] ?? '').get('view') === 'archived';
    const [products, setProducts] = useState(getProducts);
    const categories = getCategories();
    const [search, setSearch] = useState('');
    const [category, setCategory] = useState<ProductCategory>('all');
    const archivedCount = products.filter((product) => Boolean(product.deletedAt)).length;

    useEffect(() => {
        setProducts(getProducts());
    }, []);

    const filteredProducts = useMemo(() => {
        const query = search.trim().toLocaleLowerCase('id-ID');

        return products.filter((product) => {
            if (showArchived !== Boolean(product.deletedAt)) return false;
            const matchesSearch = `${product.name} ${product.sku}`.toLocaleLowerCase('id-ID').includes(query);
            const matchesCategory = category === 'all' || product.category === category;

            return matchesSearch && matchesCategory;
        });
    }, [category, search, showArchived]);

    function handleArchive(productId: number, productName: string) {
        if (!window.confirm(`Pindahkan "${productName}" ke arsip produk? Produk dapat dipulihkan kapan saja.`)) return;
        archiveProduct(productId);
        setProducts(getProducts());
    }

    function handleRestore(productId: number) {
        restoreProduct(productId);
        setProducts(getProducts());
    }

    function toggleProductStatus(productId: number) {
        saveProducts(
            products.map((product) =>
                product.id === productId ? { ...product, isActive: product.isActive === false } : product,
            ),
        );
        setProducts(getProducts());
    }

    return (
        <>
            <Head title={`${showArchived ? 'Arsip produk' : 'Produk'} | Admin`} />
            <AdminLayout>
                <main className="text-[#30251f]">
                    <PageHeader
                        section={`Manajemen / ${showArchived ? 'Arsip produk' : 'Katalog'}`}
                        title={showArchived ? 'Riwayat produk dihapus' : 'Produk'}
                        description={
                            showArchived
                                ? 'Riwayat produk yang dihapus. Produk tetap tersimpan dan bisa dipulihkan.'
                                : 'Lihat dan cari produk yang tersedia di katalog toko.'
                        }
                        actions={
                            <>
                                <Link
                                    href={showArchived ? '/admin/products' : '/admin/products?view=archived'}
                                    className={`inline-flex h-10 items-center justify-center gap-2 rounded-xl border px-3.5 text-sm font-semibold transition ${showArchived ? 'border-orange-200 bg-orange-50 text-orange-800' : 'border-[#eae3dd] bg-white text-[#75665a] hover:border-orange-200 hover:text-orange-700'}`}
                                >
                                    <Trash2 size={16} /> {showArchived ? 'Kembali ke produk' : 'Riwayat dihapus'}
                                    {!showArchived && (
                                        <span className="inline-flex min-w-5 items-center justify-center rounded-full bg-[#f5f1ed] px-1.5 py-0.5 text-[11px]">
                                            {archivedCount}
                                        </span>
                                    )}
                                </Link>
                                {!showArchived && (
                                    <Link
                                        href="/admin/products/form"
                                        className="inline-flex h-10 items-center justify-center gap-2 rounded-xl bg-orange-600 px-4 text-sm font-semibold text-white shadow-sm transition hover:bg-orange-700 focus:outline-none focus:ring-4 focus:ring-orange-200"
                                    >
                                        <Plus size={17} /> Tambah produk
                                    </Link>
                                )}
                            </>
                        }
                    />

                    <section className="rounded-2xl border border-[#eee7e1] bg-white p-4 sm:p-6">
                        <div className="mb-5 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                            <div>
                                <h2 className="font-semibold">
                                    {showArchived ? 'Riwayat produk dihapus' : 'Daftar produk aktif'}
                                </h2>
                                <p className="mt-1 text-sm text-[#958579]">{filteredProducts.length} produk</p>
                            </div>
                            <div className="flex flex-col gap-3 sm:flex-row">
                                <label className="relative block sm:w-72">
                                    <Search
                                        size={17}
                                        className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-[#a39386]"
                                    />
                                    <input
                                        type="search"
                                        value={search}
                                        onChange={(event) => setSearch(event.target.value)}
                                        placeholder="Cari nama atau SKU..."
                                        aria-label="Cari produk berdasarkan nama atau SKU"
                                        className="h-10 w-full rounded-xl border border-[#eae3dd] bg-[#fcfbfa] pl-10 pr-3 text-sm outline-none transition placeholder:text-[#a89a8e] focus:border-orange-400 focus:bg-white focus:ring-4 focus:ring-orange-100"
                                    />
                                </label>
                                <ProductCategorySelect
                                    value={category}
                                    onChange={setCategory}
                                    includeAll
                                    ariaLabel="Filter kategori"
                                    className="h-10 rounded-xl border border-[#eae3dd] bg-white pl-3 text-sm text-[#59483c] outline-none transition hover:border-[#d8cec5] focus:border-orange-400 focus:ring-4 focus:ring-orange-100"
                                />
                            </div>
                        </div>

                        <ProductTable
                            products={filteredProducts}
                            categories={categories}
                            showArchived={showArchived}
                            onRestore={handleRestore}
                            onToggleStatus={toggleProductStatus}
                            onArchive={handleArchive}
                        />
                    </section>
                </main>
            </AdminLayout>
        </>
    );
}
