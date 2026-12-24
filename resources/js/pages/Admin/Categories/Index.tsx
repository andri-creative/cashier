import { useEffect, useMemo, useState, type FormEvent } from 'react';
import { Head } from '@inertiajs/react';
import { Plus } from 'lucide-react';

import { getCategories, saveCategories } from '@/features/products/category-storage';
import PageHeader from '@/features/admin/components/PageHeader';
import CategoryEditor from '@/features/products/components/CategoryEditor';
import CategoryList from '@/features/products/components/CategoryList';
import { getProducts } from '@/features/pos/lib/product-storage';
import type { ProductCategoryRecord } from '@/features/pos/types';
import AdminLayout from '@/layouts/AdminLayout';

export default function CategoryIndex() {
    const [categories, setCategories] = useState(getCategories);
    const [products, setProducts] = useState(getProducts);
    const [search, setSearch] = useState('');
    const [editingId, setEditingId] = useState<string | null>(null);
    const [name, setName] = useState('');
    const [isFormOpen, setIsFormOpen] = useState(false);

    useEffect(() => {
        setCategories(getCategories());
        setProducts(getProducts());
    }, []);

    const filteredCategories = useMemo(() => {
        const query = search.trim().toLocaleLowerCase('id-ID');
        return categories.filter(({ id, name: categoryName }) =>
            `${categoryName} ${id}`.toLocaleLowerCase('id-ID').includes(query),
        );
    }, [categories, search]);

    function resetForm() {
        setName('');
        setEditingId(null);
        setIsFormOpen(false);
    }

    function editCategory(category: ProductCategoryRecord) {
        setName(category.name);
        setEditingId(category.id);
        setIsFormOpen(true);
    }

    function submit(event: FormEvent<HTMLFormElement>) {
        event.preventDefault();
        const cleanName = name.trim();
        if (!cleanName) return;

        let nextCategories: ProductCategoryRecord[];
        if (editingId) {
            nextCategories = categories.map((category) =>
                category.id === editingId ? { ...category, name: cleanName } : category,
            );
        } else {
            const baseId =
                cleanName
                    .toLocaleLowerCase('id-ID')
                    .normalize('NFD')
                    .replace(/[\u0300-\u036f]/g, '')
                    .replace(/[^a-z0-9]+/g, '-')
                    .replace(/^-|-$/g, '') || 'kategori';
            let id = baseId;
            let suffix = 2;
            while (categories.some((category) => category.id === id)) id = `${baseId}-${suffix++}`;
            nextCategories = [...categories, { id, name: cleanName, isActive: true }];
        }

        saveCategories(nextCategories);
        setCategories(nextCategories);
        resetForm();
    }

    function toggleCategory(categoryId: string) {
        const nextCategories = categories.map((category) =>
            category.id === categoryId ? { ...category, isActive: !category.isActive } : category,
        );
        saveCategories(nextCategories);
        setCategories(nextCategories);
    }

    return (
        <>
            <Head title="Kategori | Admin" />
            <AdminLayout>
                <main className="text-[#30251f]">
                    <PageHeader
                        section="Manajemen / Katalog"
                        title="Kategori"
                        description="Buat dan atur kategori untuk mengelompokkan produk toko."
                        actions={
                            <button
                                type="button"
                                onClick={() => {
                                    setEditingId(null);
                                    setName('');
                                    setIsFormOpen(true);
                                }}
                                className="inline-flex h-10 w-fit items-center justify-center gap-2 rounded-xl bg-orange-600 px-4 text-sm font-semibold text-white shadow-sm transition hover:bg-orange-700 focus:outline-none focus:ring-4 focus:ring-orange-200"
                            >
                                <Plus size={17} /> Tambah kategori
                            </button>
                        }
                    />

                    {isFormOpen && (
                        <CategoryEditor
                            editingId={editingId}
                            name={name}
                            onNameChange={setName}
                            onSubmit={submit}
                            onClose={resetForm}
                        />
                    )}

                    <CategoryList
                        filteredCategories={filteredCategories}
                        products={products}
                        search={search}
                        setSearch={setSearch}
                        editCategory={editCategory}
                        toggleCategory={toggleCategory}
                    />
                </main>
            </AdminLayout>
        </>
    );
}
