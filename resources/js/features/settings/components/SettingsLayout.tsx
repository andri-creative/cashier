import { Link, usePage } from '@inertiajs/react';
import { BarChart3, LockKeyhole, UserRound } from 'lucide-react';
import type { ReactNode } from 'react';

const sections = [
    { href: '/settings', label: 'Ringkasan saya', icon: BarChart3 },
    { href: '/settings/profile', label: 'Profil', icon: UserRound },
    { href: '/settings/security', label: 'Keamanan', icon: LockKeyhole },
] as const;

export default function SettingsLayout({ children }: { children: ReactNode }) {
    const { url } = usePage();
    const currentPath = url.split('?')[0];

    return (
        <main className="min-h-screen bg-[#f8f7f5] px-4 py-5 text-[#30251f] sm:px-6 sm:py-7 lg:px-8">
            <div className="mx-auto max-w-6xl">
                <header className="mb-7 flex flex-col gap-4 border-b border-[#eee8e2] pb-6 sm:flex-row sm:items-center sm:justify-between">
                    <div>
                        <p className="text-xs font-semibold uppercase tracking-[0.14em] text-orange-600">Area akun</p>
                        <h1 className="mt-1.5 text-2xl font-semibold tracking-tight sm:text-3xl">
                            Pengaturan toko & akun
                        </h1>
                        <p className="mt-1 text-sm text-[#8b7b6e]">
                            Kelola identitas toko, tampilan POS, dan akun kasir.
                        </p>
                    </div>
                    <Link
                        href="/pos"
                        className="inline-flex h-10 items-center justify-center rounded-xl border border-[#eae3dd] bg-white px-4 text-sm font-semibold text-[#59483c] transition hover:border-orange-300 hover:text-orange-700"
                    >
                        Kembali ke POS
                    </Link>
                </header>

                <div className="grid gap-5 md:grid-cols-[230px_minmax(0,1fr)] md:gap-7">
                    <aside className="h-fit rounded-2xl border border-[#eee7e1] bg-white p-3">
                        <div className="flex items-center gap-3 border-b border-[#f2ede9] px-2 pb-4 pt-2">
                            <img
                                src="/images/cashier-avatar.svg"
                                alt="Foto profil kasir"
                                className="size-11 rounded-full object-cover"
                            />
                            <div className="min-w-0">
                                <p className="truncate text-sm font-semibold">Andrianto</p>
                                <p className="mt-0.5 text-xs text-[#958579]">Kasir</p>
                            </div>
                        </div>
                        <nav aria-label="Menu pengaturan" className="mt-3 flex gap-2 overflow-x-auto md:flex-col">
                            {sections.map(({ href, label, icon: Icon }) => {
                                const isCurrent = currentPath === href;

                                return (
                                    <Link
                                        key={href}
                                        href={href}
                                        aria-current={isCurrent ? 'page' : undefined}
                                        className={`flex shrink-0 items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition md:w-full ${isCurrent ? 'bg-[#fff0e4] text-orange-800' : 'text-[#75665a] hover:bg-[#f8f5f2]'}`}
                                    >
                                        <Icon size={17} />
                                        {label}
                                    </Link>
                                );
                            })}
                        </nav>
                    </aside>

                    <section className="min-w-0">{children}</section>
                </div>
            </div>
        </main>
    );
}
