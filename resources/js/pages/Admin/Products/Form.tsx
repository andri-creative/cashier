import { useEffect, useState, type FormEvent } from 'react';
import { Head, Link, router, usePage } from '@inertiajs/react';
import { ArrowLeft, Boxes, CircleDollarSign, PackageCheck } from 'lucide-react';

import ProductVariantsEditor from '@/features/products/components/ProductVariantsEditor';
import ProductInfoSection from '@/features/products/components/ProductInfoSection';
import FieldLabel from '@/features/products/components/FieldLabel';
import type { ProductFormValues } from '@/features/products/types';
import { getProducts, saveProducts } from '@/features/pos/lib/product-storage';
import type { Product, ProductVariant } from '@/features/pos/types';
import AdminLayout from '@/layouts/AdminLayout';

const emptyProduct: ProductFormValues = {
    name: '',
    sku: '',
    price: 0,
    stock: 0,
    description: '',
    category: 'coffee',
    image: '',
};

const inputClassName =
    'mt-2 h-11 w-full rounded-lg border border-[#e7e1dc] bg-white px-3.5 text-sm text-[#30251f] outline-none transition placeholder:text-[#aa9d92] hover:border-[#d8cec5] focus:border-orange-500 focus:ring-4 focus:ring-orange-500/10';

export default function ProductForm() {
    const { url } = usePage();
    const query = url.split('?')[1] ?? '';
    const productId = Number(new URLSearchParams(query).get('id')) || null;
    const [products, setProducts] = useState(getProducts);
    const [values, setValues] = useState<ProductFormValues>(emptyProduct);
    const [hasSku, setHasSku] = useState(false);
    const [isActive, setIsActive] = useState(true);
    const [hasVariants, setHasVariants] = useState(false);
    const [variants, setVariants] = useState<ProductVariant[]>([]);
    const currentProduct = productId ? products.find((product) => product.id === productId) : undefined;
    const isEditing = Boolean(productId);

    useEffect(() => {
        const storedProducts = getProducts();
        setProducts(storedProducts);
        const storedProduct = productId ? storedProducts.find((product) => product.id === productId) : undefined;
        setValues(storedProduct ?? emptyProduct);
        setHasSku(Boolean(storedProduct?.sku));
        setIsActive(storedProduct?.isActive !== false);
        setHasVariants(Boolean(storedProduct?.variants?.length));
        setVariants(
            storedProduct?.variants?.map((variant) => ({ ...variant, isActive: variant.isActive !== false })) ?? [],
        );
    }, [productId]);

    function update<K extends keyof ProductFormValues>(key: K, value: ProductFormValues[K]) {
        setValues((current) => ({ ...current, [key]: value }));
    }

    function handleImageChange(file?: File) {
        if (!file) return;
        const reader = new FileReader();
        reader.onload = () => update('image', typeof reader.result === 'string' ? reader.result : '');
        reader.readAsDataURL(file);
    }

    function submit(event: FormEvent<HTMLFormElement>) {
        event.preventDefault();

        const product: Product = {
            ...values,
            price: hasVariants ? (variants[0]?.price ?? 0) : values.price,
            stock: hasVariants ? (variants[0]?.stock ?? 0) : values.stock,
            id: productId ?? Math.max(0, ...products.map(({ id }) => id)) + 1,
            variants: hasVariants ? variants : undefined,
            isActive,
        };

        saveProducts(
            productId ? products.map((item) => (item.id === productId ? product : item)) : [...products, product],
        );
        router.visit('/admin/products');
    }

    return (
        <>
            <Head title={`${isEditing ? 'Edit produk' : 'Tambah produk'} | Admin`} />
            <AdminLayout>
                <main className="mx-auto max-w-6xl text-[#30251f]">
                    <div className="mb-6 flex items-center justify-between">
                        <Link
                            href="/admin/products"
                            className="inline-flex items-center gap-2 text-sm font-medium text-[#75665a] transition hover:text-orange-700"
                        >
                            <ArrowLeft size={16} /> Kembali ke produk
                        </Link>
                        <span className="hidden rounded-full border border-[#eae3dd] bg-white px-3 py-1.5 text-xs font-medium text-[#75665a] sm:inline-flex">
                            Katalog produk
                        </span>
                    </div>

                    <header className="mb-7 rounded-2xl border border-[#eee7e1] bg-white px-5 py-5 shadow-sm sm:px-7 sm:py-6">
                        <div className="flex items-start gap-4">
                            <span className="flex size-11 shrink-0 items-center justify-center rounded-xl bg-orange-50 text-orange-700">
                                <Boxes size={20} />
                            </span>
                            <div>
                                <p className="text-xs font-semibold uppercase tracking-[0.13em] text-orange-700">
                                    Manajemen katalog
                                </p>
                                <h1 className="mt-1 text-2xl font-semibold tracking-tight sm:text-[30px]">
                                    {isEditing ? 'Edit produk' : 'Tambah produk'}
                                </h1>
                                <p className="mt-1.5 max-w-2xl text-sm leading-6 text-[#8b7b6e]">
                                    {isEditing
                                        ? 'Perbarui informasi produk agar katalog toko tetap akurat.'
                                        : 'Lengkapi informasi produk, lalu atur harga dan stoknya.'}
                                </p>
                            </div>
                        </div>
                    </header>

                    {!currentProduct && isEditing ? (
                        <section className="rounded-xl border border-[#eae3dd] bg-white p-6 text-sm text-[#75665a]">
                            Produk tidak ditemukan.{' '}
                            <Link
                                href="/admin/products"
                                className="font-semibold text-orange-700 hover:text-orange-800"
                            >
                                Kembali ke daftar produk
                            </Link>
                            .
                        </section>
                    ) : (
                        <form onSubmit={submit}>
                            <div
                                className={`grid items-start gap-5 xl:gap-6 ${hasVariants ? 'lg:grid-cols-[minmax(0,1.15fr)_minmax(340px,0.85fr)]' : 'lg:grid-cols-[minmax(0,1fr)_340px]'}`}
                            >
                                <div className="space-y-5">
                                    <ProductInfoSection
                                        values={values}
                                        update={update}
                                        isActive={isActive}
                                        setIsActive={setIsActive}
                                        hasSku={hasSku}
                                        setHasSku={setHasSku}
                                        handleImageChange={handleImageChange}
                                    />
                                </div>

                                <aside className="space-y-5">
                                    <ProductVariantsEditor
                                        hasVariants={hasVariants}
                                        setHasVariants={setHasVariants}
                                        variants={variants}
                                        setVariants={setVariants}
                                    />
                                    {!hasVariants && (
                                        <section className="overflow-hidden rounded-2xl border border-[#eae3dd] bg-white shadow-sm">
                                            <div className="flex items-start gap-3 border-b border-[#f0eae5] px-5 py-4">
                                                <span className="mt-0.5 flex size-9 items-center justify-center rounded-lg bg-[#fff3e9] text-orange-700">
                                                    <CircleDollarSign size={17} />
                                                </span>
                                                <div>
                                                    <h2 className="text-sm font-semibold">Harga dan stok</h2>
                                                    <p className="mt-1 text-xs leading-5 text-[#958579]">
                                                        Nilai jual dan ketersediaan produk.
                                                    </p>
                                                </div>
                                            </div>
                                            <div className="space-y-5 p-5">
                                                <label className="block">
                                                    <FieldLabel>
                                                        Harga jual <span className="text-orange-600">*</span>
                                                    </FieldLabel>
                                                    <div className="relative">
                                                        <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-sm font-medium text-[#958579]">
                                                            Rp
                                                        </span>
                                                        <input
                                                            required
                                                            type="number"
                                                            min="0"
                                                            step="500"
                                                            value={values.price || ''}
                                                            onChange={(event) =>
                                                                update('price', Number(event.target.value))
                                                            }
                                                            placeholder="0"
                                                            className={`${inputClassName} pl-10`}
                                                        />
                                                    </div>
                                                </label>
                                                <label className="block">
                                                    <FieldLabel>
                                                        Stok tersedia <span className="text-orange-600">*</span>
                                                    </FieldLabel>
                                                    <div className="relative">
                                                        <PackageCheck
                                                            size={16}
                                                            className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[#958579]"
                                                        />
                                                        <input
                                                            required
                                                            type="number"
                                                            min="0"
                                                            step="1"
                                                            value={values.stock}
                                                            onChange={(event) =>
                                                                update('stock', Number(event.target.value))
                                                            }
                                                            className={`${inputClassName} pl-10`}
                                                        />
                                                    </div>
                                                </label>
                                            </div>
                                        </section>
                                    )}

                                    <div className="rounded-xl border border-[#f0e6dc] bg-[#fffaf6] px-4 py-3.5 text-xs leading-5 text-[#806d5e]">
                                        <span className="font-semibold text-[#59483c]">Catatan:</span>{' '}
                                        {hasVariants
                                            ? `Harga dan stok utama mengikuti varian default${variants[0]?.name ? ` (${variants[0].name})` : ''}.`
                                            : 'Harga dan stok dapat diperbarui kapan saja melalui menu edit produk.'}
                                    </div>
                                </aside>
                            </div>

                            <footer className="mt-5 flex flex-col-reverse gap-3 rounded-xl border border-[#eae3dd] bg-white px-5 py-4 sm:flex-row sm:items-center sm:justify-between sm:px-6">
                                <p className="text-xs text-[#958579]">
                                    <span className="text-orange-600">*</span> Wajib diisi
                                </p>
                                <div className="flex flex-col-reverse gap-2 sm:flex-row">
                                    <Link
                                        href="/admin/products"
                                        className="inline-flex h-10 items-center justify-center rounded-lg border border-[#e7e1dc] bg-white px-4 text-sm font-semibold text-[#75665a] transition hover:bg-[#faf8f6]"
                                    >
                                        Batal
                                    </Link>
                                    <button
                                        type="submit"
                                        className="inline-flex h-10 items-center justify-center rounded-lg bg-orange-600 px-4 text-sm font-semibold text-white shadow-sm transition hover:bg-orange-700 focus:outline-none focus:ring-4 focus:ring-orange-500/20"
                                    >
                                        {isEditing ? 'Simpan perubahan' : 'Simpan produk'}
                                    </button>
                                </div>
                            </footer>
                        </form>
                    )}
                </main>
            </AdminLayout>
        </>
    );
}
