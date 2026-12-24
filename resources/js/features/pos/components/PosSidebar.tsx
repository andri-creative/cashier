import { Link, router } from '@inertiajs/react';
import { Boxes, LayoutGrid, LogOut, Settings, Store, Tags } from 'lucide-react';

import { getCategories } from '../../products/category-storage';
import type { ProductCategory } from '../types';
import { usePermissions } from '../../users/usePermissions';

interface PosSidebarProps {
    selectedCategory: ProductCategory;
    onSelectCategory: (category: ProductCategory) => void;
}

export default function PosSidebar({ selectedCategory, onSelectCategory }: PosSidebarProps) {
    const permissions = usePermissions();
    const categories = [
        { id: 'all', label: 'Semua', icon: LayoutGrid },
        ...getCategories()
            .filter((category) => category.isActive)
            .map((category) => ({ id: category.id, label: category.name, icon: Tags })),
    ];

    return (
        <aside className="fixed inset-y-0 left-0 z-30 hidden w-[72px] flex-col items-center border-r border-[#eee8e2] bg-white py-5 md:flex">
            <Link
                href="/pos"
                aria-label="Kasir POS"
                className="flex size-10 items-center justify-center rounded-xl bg-orange-600 text-white shadow-sm shadow-orange-600/20"
            >
                <Store size={19} />
            </Link>

            <nav aria-label="Kategori produk" className="mt-10 flex flex-col items-center gap-3">
                {categories.map(({ id, label, icon: Icon }) => {
                    const isSelected = selectedCategory === id;

                    return (
                        <button
                            key={id}
                            type="button"
                            aria-label={label}
                            aria-pressed={isSelected}
                            title={label}
                            onClick={() => onSelectCategory(id)}
                            className={`flex size-11 items-center justify-center rounded-xl transition ${isSelected ? 'bg-[#fff0e4] text-orange-700 ring-1 ring-orange-200/80' : 'text-[#a4978b] hover:bg-[#f8f5f2] hover:text-[#59483c]'}`}
                        >
                            <Icon size={20} />
                        </button>
                    );
                })}
            </nav>
            <div className="mt-auto flex w-full flex-col items-center gap-3">
                {permissions.includes('products.manage') && <Link
                    href="/admin/products"
                    aria-label="Manajemen produk"
                    title="Manajemen produk"
                    className="flex size-11 items-center justify-center rounded-xl text-[#a4978b] transition hover:bg-[#f8f5f2] hover:text-[#59483c]"
                >
                    <Boxes size={19} />
                </Link>}
                <Link
                    href="/settings"
                    aria-label="Pengaturan"
                    title="Pengaturan"
                    className="flex size-11 items-center justify-center rounded-xl text-[#a4978b] transition hover:bg-[#f8f5f2] hover:text-[#59483c]"
                >
                    <Settings size={19} />
                </Link>
                <button
                    type="button"
                    aria-label="Keluar"
                    title="Keluar"
                    onClick={() => router.post('/logout')}
                    className="flex size-11 items-center justify-center rounded-xl text-[#a4978b] transition hover:bg-red-50 hover:text-red-600"
                >
                    <LogOut size={19} />
                </button>
            </div>
        </aside>
    );
}
