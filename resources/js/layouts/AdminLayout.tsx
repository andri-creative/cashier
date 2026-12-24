import { Link, router, usePage } from '@inertiajs/react';
import {
    BadgePercent,
    Boxes,
    ChartNoAxesCombined,
    ChevronRight,
    CircleUserRound,
    LayoutDashboard,
    Settings,
    Store,
    Tags,
    UsersRound,
    KeyRound,
    LogOut,
} from 'lucide-react';
import type { ReactNode } from 'react';
import { usePermissions } from '@/features/users/usePermissions';

export default function AdminLayout({ children }: { children: ReactNode }) {
    const currentPath = usePage().url.split('?')[0];
    const permissions = usePermissions();
    const adminHome = permissions.includes('dashboard.view')
        ? '/admin'
        : permissions.includes('products.manage')
          ? '/admin/products'
          : permissions.includes('categories.manage')
            ? '/admin/categories'
            : permissions.includes('users.manage')
              ? '/admin/users'
              : permissions.includes('roles.manage')
                ? '/admin/roles'
                : permissions.includes('settings.manage')
                  ? '/admin/settings/store'
                  : permissions.includes('promotions.manage')
                    ? '/admin/promotions'
                    : '/admin/reports';

    return (
        <div className="min-h-screen bg-[#f8f7f5] text-[#30251f]">
            <aside className="fixed inset-y-0 left-0 z-30 hidden w-64 flex-col border-r border-[#eee8e2] bg-white px-4 py-5 xl:flex">
                <Link href={adminHome} className="flex items-center gap-3 rounded-xl px-2 py-2">
                    <span className="flex size-10 items-center justify-center rounded-xl bg-orange-600 text-white shadow-sm shadow-orange-600/20">
                        <Store size={19} />
                    </span>
                    <span>
                        <span className="block text-sm font-bold">Kasir Admin</span>
                        <span className="mt-0.5 block text-xs text-[#958579]">Manajemen toko</span>
                    </span>
                </Link>

                <p className="mb-2 mt-9 px-3 text-[11px] font-semibold uppercase tracking-[0.14em] text-[#a39386]">
                    Utama
                </p>
                <nav aria-label="Navigasi utama admin" className="flex flex-col gap-1.5">
                    {permissions.includes('dashboard.view') && <Link
                        href="/admin"
                        aria-current={currentPath === '/admin' ? 'page' : undefined}
                        className={`flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-semibold transition ${currentPath === '/admin' ? 'bg-[#fff0e4] text-orange-800' : 'text-[#75665a] hover:bg-[#f8f5f2]'}`}
                    >
                        <LayoutDashboard size={18} /> Dashboard
                        {currentPath === '/admin' && <ChevronRight size={15} className="ml-auto" />}
                    </Link>}
                </nav>

                <p className="mb-2 mt-7 px-3 text-[11px] font-semibold uppercase tracking-[0.14em] text-[#a39386]">
                    Katalog
                </p>
                <nav aria-label="Navigasi katalog" className="flex flex-col gap-1.5">
                    {permissions.includes('products.manage') && <Link
                        href="/admin/products"
                        aria-current={currentPath === '/admin/products' ? 'page' : undefined}
                        className={`flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-semibold transition ${currentPath === '/admin/products' ? 'bg-[#fff0e4] text-orange-800' : 'text-[#75665a] hover:bg-[#f8f5f2]'}`}
                    >
                        <Boxes size={18} /> Produk
                        {currentPath === '/admin/products' && <ChevronRight size={15} className="ml-auto" />}
                    </Link>}
                    {permissions.includes('categories.manage') && <Link
                        href="/admin/categories"
                        aria-current={currentPath === '/admin/categories' ? 'page' : undefined}
                        className={`flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-semibold transition ${currentPath === '/admin/categories' ? 'bg-[#fff0e4] text-orange-800' : 'text-[#75665a] hover:bg-[#f8f5f2]'}`}
                    >
                        <Tags size={18} /> Kategori
                        {currentPath === '/admin/categories' && <ChevronRight size={15} className="ml-auto" />}
                    </Link>}
                    {permissions.includes('users.manage') && <Link
                        href="/admin/users"
                        aria-current={currentPath.startsWith('/admin/users') ? 'page' : undefined}
                        className={`flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-semibold transition ${currentPath.startsWith('/admin/users') ? 'bg-[#fff0e4] text-orange-800' : 'text-[#75665a] hover:bg-[#f8f5f2]'}`}
                    >
                        <UsersRound size={18} /> User
                        {currentPath.startsWith('/admin/users') && <ChevronRight size={15} className="ml-auto" />}
                    </Link>}
                    {permissions.includes('roles.manage') && <Link
                        href="/admin/roles"
                        aria-current={currentPath.startsWith('/admin/roles') ? 'page' : undefined}
                        className={`flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-semibold transition ${currentPath.startsWith('/admin/roles') ? 'bg-[#fff0e4] text-orange-800' : 'text-[#75665a] hover:bg-[#f8f5f2]'}`}
                    >
                        <KeyRound size={18} /> Peran & izin
                        {currentPath.startsWith('/admin/roles') && <ChevronRight size={15} className="ml-auto" />}
                    </Link>}
                    {permissions.includes('settings.manage') && <Link
                        href="/admin/settings/store"
                        aria-current={currentPath === '/admin/settings/store' ? 'page' : undefined}
                        className={`flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-semibold transition ${currentPath === '/admin/settings/store' ? 'bg-[#fff0e4] text-orange-800' : 'text-[#75665a] hover:bg-[#f8f5f2]'}`}
                    >
                        <Settings size={18} /> Pengaturan toko & POS
                        {currentPath === '/admin/settings/store' && <ChevronRight size={15} className="ml-auto" />}
                    </Link>}
                    {permissions.includes('promotions.manage') && <Link
                        href="/admin/promotions"
                        aria-current={currentPath.startsWith('/admin/promotions') ? 'page' : undefined}
                        className={`flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-semibold transition ${currentPath.startsWith('/admin/promotions') ? 'bg-[#fff0e4] text-orange-800' : 'text-[#75665a] hover:bg-[#f8f5f2]'}`}
                    >
                        <BadgePercent size={18} /> Diskon & promo
                        {currentPath.startsWith('/admin/promotions') && <ChevronRight size={15} className="ml-auto" />}
                    </Link>}
                </nav>

                <p className="mb-2 mt-7 px-3 text-[11px] font-semibold uppercase tracking-[0.14em] text-[#a39386]">
                    Laporan
                </p>
                <nav aria-label="Navigasi laporan" className="flex flex-col gap-1.5">
                    {permissions.includes('reports.view') && <Link
                        href="/admin/reports"
                        aria-current={currentPath === '/admin/reports' ? 'page' : undefined}
                        className={`flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-semibold transition ${currentPath === '/admin/reports' ? 'bg-[#fff0e4] text-orange-800' : 'text-[#75665a] hover:bg-[#f8f5f2]'}`}
                    >
                        <ChartNoAxesCombined size={18} /> Laporan penjualan
                        {currentPath === '/admin/reports' && <ChevronRight size={15} className="ml-auto" />}
                    </Link>}
                </nav>

                <div className="mt-auto flex flex-col gap-1.5 border-t border-[#f0eae5] pt-4">
                    <Link
                        href="/settings"
                        className="flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium text-[#75665a] transition hover:bg-[#f8f5f2]"
                    >
                        <CircleUserRound size={18} /> Pengaturan akun
                    </Link>
                    {permissions.includes('pos.access') && <Link
                        href="/pos"
                        className="flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium text-[#75665a] transition hover:bg-[#f8f5f2]"
                    >
                        <Store size={18} /> Kembali ke POS
                    </Link>}
                    <button
                        type="button"
                        onClick={() => router.post('/logout')}
                        className="flex items-center gap-3 rounded-xl px-3 py-2.5 text-left text-sm font-medium text-[#75665a] transition hover:bg-red-50 hover:text-red-600"
                    >
                        <LogOut size={18} /> Keluar
                    </button>
                </div>
            </aside>

            <div className="xl:pl-64">
                <header className="sticky top-0 z-20 border-b border-[#eee8e2] bg-white/95 px-4 py-3 backdrop-blur xl:hidden">
                    <div className="mb-3 flex items-center gap-2.5">
                        <span className="flex size-9 items-center justify-center rounded-lg bg-orange-600 text-white">
                            <Store size={17} />
                        </span>
                        <div>
                            <p className="text-sm font-bold">Kasir Admin</p>
                            <p className="text-[11px] text-[#958579]">Manajemen toko</p>
                        </div>
                    </div>
                    <nav aria-label="Navigasi admin" className="flex gap-2 overflow-x-auto">
                        {permissions.includes('dashboard.view') && <Link
                            href="/admin"
                            aria-current={currentPath === '/admin' ? 'page' : undefined}
                            className={`inline-flex shrink-0 items-center gap-2 rounded-lg px-3 py-2 text-xs font-semibold ${currentPath === '/admin' ? 'bg-[#fff0e4] text-orange-800' : 'text-[#75665a]'}`}
                        >
                            <LayoutDashboard size={15} /> Dashboard
                        </Link>}
                        {permissions.includes('products.manage') && <Link
                            href="/admin/products"
                            aria-current={currentPath === '/admin/products' ? 'page' : undefined}
                            className={`inline-flex shrink-0 items-center gap-2 rounded-lg px-3 py-2 text-xs font-semibold ${currentPath === '/admin/products' ? 'bg-[#fff0e4] text-orange-800' : 'text-[#75665a]'}`}
                        >
                            <Boxes size={15} /> Produk
                        </Link>}
                        {permissions.includes('categories.manage') && <Link
                            href="/admin/categories"
                            aria-current={currentPath === '/admin/categories' ? 'page' : undefined}
                            className={`inline-flex shrink-0 items-center gap-2 rounded-lg px-3 py-2 text-xs font-semibold ${currentPath === '/admin/categories' ? 'bg-[#fff0e4] text-orange-800' : 'text-[#75665a]'}`}
                        >
                            <Tags size={15} /> Kategori
                        </Link>}
                        {permissions.includes('users.manage') && <Link
                            href="/admin/users"
                            aria-current={currentPath.startsWith('/admin/users') ? 'page' : undefined}
                            className={`inline-flex shrink-0 items-center gap-2 rounded-lg px-3 py-2 text-xs font-semibold ${currentPath.startsWith('/admin/users') ? 'bg-[#fff0e4] text-orange-800' : 'text-[#75665a]'}`}
                        >
                            <UsersRound size={15} /> User
                        </Link>}
                        {permissions.includes('roles.manage') && <Link
                            href="/admin/roles"
                            aria-current={currentPath.startsWith('/admin/roles') ? 'page' : undefined}
                            className={`inline-flex shrink-0 items-center gap-2 rounded-lg px-3 py-2 text-xs font-semibold ${currentPath.startsWith('/admin/roles') ? 'bg-[#fff0e4] text-orange-800' : 'text-[#75665a]'}`}
                        >
                            <KeyRound size={15} /> Role
                        </Link>}
                        {permissions.includes('settings.manage') && <Link
                            href="/admin/settings/store"
                            aria-current={currentPath === '/admin/settings/store' ? 'page' : undefined}
                            className={`inline-flex shrink-0 items-center gap-2 rounded-lg px-3 py-2 text-xs font-semibold ${currentPath === '/admin/settings/store' ? 'bg-[#fff0e4] text-orange-800' : 'text-[#75665a]'}`}
                        >
                            <Settings size={15} /> Toko & POS
                        </Link>}
                        {permissions.includes('promotions.manage') && <Link
                            href="/admin/promotions"
                            aria-current={currentPath.startsWith('/admin/promotions') ? 'page' : undefined}
                            className={`inline-flex shrink-0 items-center gap-2 rounded-lg px-3 py-2 text-xs font-semibold ${currentPath.startsWith('/admin/promotions') ? 'bg-[#fff0e4] text-orange-800' : 'text-[#75665a]'}`}
                        >
                            <BadgePercent size={15} /> Diskon
                        </Link>}
                        {permissions.includes('reports.view') && <Link
                            href="/admin/reports"
                            aria-current={currentPath === '/admin/reports' ? 'page' : undefined}
                            className={`inline-flex shrink-0 items-center gap-2 rounded-lg px-3 py-2 text-xs font-semibold ${currentPath === '/admin/reports' ? 'bg-[#fff0e4] text-orange-800' : 'text-[#75665a]'}`}
                        >
                            <ChartNoAxesCombined size={15} /> Laporan
                        </Link>}
                        <Link
                            href="/settings"
                            aria-label="Pengaturan akun"
                            className="ml-auto inline-flex shrink-0 items-center justify-center rounded-lg border border-[#eae3dd] px-3 py-2 text-[#75665a]"
                        >
                            <Settings size={16} />
                        </Link>
                        <button
                            type="button"
                            aria-label="Keluar"
                            onClick={() => router.post('/logout')}
                            className="inline-flex shrink-0 items-center justify-center rounded-lg border border-[#eae3dd] px-3 py-2 text-[#75665a] hover:border-red-200 hover:bg-red-50 hover:text-red-600"
                        >
                            <LogOut size={16} />
                        </button>
                    </nav>
                </header>

                <div className="mx-auto max-w-7xl px-4 py-5 sm:px-6 sm:py-7 lg:px-8">{children}</div>
            </div>
        </div>
    );
}
