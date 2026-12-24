import { useMemo, useState } from 'react';
import { Head } from '@inertiajs/react';
import { BarChart3, CalendarDays, Package, ReceiptText, Wallet } from 'lucide-react';

import MetricCard from '@/features/dashboard/components/MetricCard';
import RevenuePieChart from '@/features/dashboard/components/RevenuePieChart';
import WeeklyBarChart from '@/features/dashboard/components/WeeklyBarChart';
import { createMonthlySales, currentMonthValue, previousMonthValue } from '@/features/dashboard/lib/monthly-sales';

import { formatCurrency } from '@/features/pos/lib/currency';
import AdminLayout from '@/layouts/AdminLayout';

export default function AdminDashboard() {
    const [month, setMonth] = useState(currentMonthValue);
    const dailySales = useMemo(() => createMonthlySales(month), [month]);
    const previousMonth = previousMonthValue(month);
    const previousDailySales = useMemo(() => createMonthlySales(previousMonth), [previousMonth]);
    const totalRevenue = dailySales.reduce((total, day) => total + day.revenue, 0);
    const previousRevenue = previousDailySales.reduce((total, day) => total + day.revenue, 0);
    const revenueChange = totalRevenue - previousRevenue;
    const revenueChangePercent = previousRevenue ? (revenueChange / previousRevenue) * 100 : 0;
    const totalTransactions = dailySales.reduce((total, day) => total + day.transactions, 0);
    const totalProducts = dailySales.reduce((total, day) => total + day.products, 0);
    const averageTransaction = totalTransactions ? Math.round(totalRevenue / totalTransactions) : 0;
    const weeklySales = Array.from(
        { length: Math.max(Math.ceil(dailySales.length / 7), Math.ceil(previousDailySales.length / 7)) },
        (_, index) => ({
            label: `Minggu ${index + 1}`,
            revenue: dailySales.slice(index * 7, index * 7 + 7).reduce((total, day) => total + day.revenue, 0),
            previousRevenue: previousDailySales
                .slice(index * 7, index * 7 + 7)
                .reduce((total, day) => total + day.revenue, 0),
        }),
    );
    const maxWeeklyRevenue = Math.max(...weeklySales.flatMap((week) => [week.revenue, week.previousRevenue]), 1);
    const categorySales = [
        { label: 'Kopi', share: 0.45, color: '#ea580c' },
        { label: 'Non-kopi', share: 0.25, color: '#fb923c' },
        { label: 'Makanan', share: 0.23, color: '#fdba74' },
        { label: 'Lainnya', share: 0.07, color: '#fed7aa' },
    ].map((category) => ({ ...category, revenue: Math.round(totalRevenue * category.share) }));
    const monthLabel = new Intl.DateTimeFormat('id-ID', { month: 'long', year: 'numeric' }).format(
        new Date(`${month}-01T12:00:00`),
    );
    const previousMonthLabel = new Intl.DateTimeFormat('id-ID', { month: 'long', year: 'numeric' }).format(
        new Date(`${previousMonth}-01T12:00:00`),
    );

    return (
        <>
            <Head title="Dashboard | Admin" />
            <AdminLayout>
                <main className="text-[#30251f]">
                    <header className="mb-5 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
                        <div>
                            <p className="text-xs font-semibold uppercase tracking-[0.14em] text-orange-600">
                                Ringkasan toko
                            </p>
                            <h1 className="mt-1.5 text-2xl font-semibold tracking-tight sm:text-3xl">Dashboard</h1>
                            <p className="mt-1.5 text-sm text-[#8b7b6e]">
                                Pantau pendapatan dan aktivitas penjualan bulanan.
                            </p>
                        </div>
                        <label className="block w-full sm:w-fit">
                            <span className="mb-1.5 block text-xs font-semibold text-[#75665a]">Periode laporan</span>
                            <span className="relative block">
                                <CalendarDays
                                    size={16}
                                    className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-orange-700"
                                />
                                <input
                                    type="month"
                                    value={month}
                                    onChange={(event) => setMonth(event.target.value || currentMonthValue())}
                                    aria-label="Pilih bulan dashboard"
                                    className="h-11 w-full rounded-xl border border-[#eae3dd] bg-white pl-9 pr-3 text-sm font-medium shadow-sm outline-none transition focus:border-orange-400 focus:ring-4 focus:ring-orange-100 sm:w-auto"
                                />
                            </span>
                        </label>
                    </header>

                    <section aria-label="KPI transaksi bulanan" className="grid gap-3 sm:grid-cols-2 md:grid-cols-4">
                        <div className="relative min-h-32 min-w-0 overflow-hidden rounded-2xl bg-gradient-to-br from-[#9a3412] via-[#c2410c] to-[#ea580c] p-4 text-white shadow-sm md:p-3 xl:p-5">
                            <div className="absolute -right-8 -top-10 size-36 rounded-full border-[24px] border-white/10" />
                            <div className="relative">
                                <div className="flex items-start gap-2 text-xs font-medium leading-4 text-orange-100 xl:text-sm">
                                    <Wallet className="shrink-0" size={16} /> Pendapatan bulan ini
                                </div>
                                <p className="mt-2 break-all text-base font-bold tracking-tight md:text-sm xl:mt-3 xl:text-2xl">
                                    {formatCurrency(totalRevenue)}
                                </p>
                                <div className="mt-2 flex flex-wrap items-center gap-1.5 xl:mt-3 xl:gap-2">
                                    <span
                                        className={`rounded-full px-2 py-1 text-[10px] font-bold xl:px-2.5 xl:text-xs ${revenueChange >= 0 ? 'bg-emerald-100 text-emerald-800' : 'bg-red-100 text-red-800'}`}
                                    >
                                        {revenueChange >= 0 ? '↑' : '↓'} {Math.abs(revenueChangePercent).toFixed(1)}%
                                    </span>
                                    <span className="text-[10px] leading-4 text-orange-100 xl:text-xs">
                                        dibanding {previousMonthLabel}
                                    </span>
                                </div>
                                <p className="mt-1.5 text-[10px] leading-4 text-orange-100 xl:mt-2 xl:text-xs">
                                    Selisih {revenueChange >= 0 ? '+' : '−'}
                                    {formatCurrency(Math.abs(revenueChange))}
                                </p>
                            </div>
                        </div>
                        <MetricCard
                            label="Total transaksi"
                            value={`${totalTransactions}`}
                            detail={`transaksi · ${monthLabel}`}
                            icon={ReceiptText}
                        />
                        <MetricCard
                            label="Produk terjual"
                            value={`${totalProducts}`}
                            detail={`unit · ${monthLabel}`}
                            icon={Package}
                        />
                        <MetricCard
                            label="Rata-rata transaksi"
                            value={formatCurrency(averageTransaction)}
                            detail="nilai per transaksi"
                            icon={BarChart3}
                        />
                    </section>

                    <section
                        aria-label="Grafik penjualan bulanan"
                        className="mt-5 grid gap-4 lg:grid-cols-[minmax(0,1.45fr)_minmax(300px,0.75fr)]"
                    >
                        <div className="min-w-0 rounded-2xl border border-[#eee7e1] bg-white p-5 shadow-sm sm:p-6">
                            <div className="flex flex-wrap items-start justify-between gap-3">
                                <div>
                                    <h2 className="text-base font-bold">Tren pendapatan mingguan</h2>
                                    <p className="mt-1 text-sm text-[#958579]">
                                        Bandingkan tiap minggu dengan bulan sebelumnya.
                                    </p>
                                </div>
                                <span className="rounded-lg bg-[#fff7f0] px-2.5 py-1.5 text-xs font-semibold text-orange-800">
                                    {monthLabel}
                                </span>
                            </div>
                            <WeeklyBarChart weeklySales={weeklySales} maxWeeklyRevenue={maxWeeklyRevenue} />
                            <div className="mt-2 flex flex-wrap gap-x-5 gap-y-2 border-t border-[#f3eee9] pt-4 text-xs text-[#75665a]">
                                <span className="inline-flex items-center gap-2">
                                    <span className="size-2.5 rounded-sm bg-orange-500" />
                                    {monthLabel}
                                </span>
                                <span className="inline-flex items-center gap-2">
                                    <span className="size-2.5 rounded-sm bg-[#d6c8bc]" />
                                    {previousMonthLabel}
                                </span>
                            </div>
                        </div>

                        <div className="min-w-0 rounded-2xl border border-[#eee7e1] bg-white p-5 shadow-sm sm:p-6">
                            <h2 className="text-base font-bold">Penjualan per kategori</h2>
                            <p className="mt-1 text-sm text-[#958579]">Komposisi kategori produk · {monthLabel}</p>
                            <div className="mt-4 flex flex-col items-center gap-5 2xl:flex-row">
                                <RevenuePieChart
                                    values={categorySales.map((category) => category.revenue)}
                                    colors={categorySales.map((category) => category.color)}
                                    label={`Komposisi penjualan per kategori bulan ${monthLabel}`}
                                />
                                <ul className="w-full space-y-3">
                                    {categorySales.map((category) => (
                                        <li
                                            key={category.label}
                                            className="flex items-center justify-between gap-3 text-xs"
                                        >
                                            <span className="flex items-center gap-2 text-[#75665a]">
                                                <span
                                                    className="size-2.5 rounded-sm"
                                                    style={{ backgroundColor: category.color }}
                                                />
                                                {category.label}
                                            </span>
                                            <span className="font-semibold">{category.share * 100}%</span>
                                        </li>
                                    ))}
                                </ul>
                            </div>
                        </div>
                    </section>

                    <section className="mt-5 min-w-0 rounded-2xl border border-[#eee7e1] bg-white p-5 shadow-sm sm:p-6">
                        <div className="mb-4">
                            <h2 className="text-base font-bold">Rincian pendapatan mingguan</h2>
                            <p className="mt-1 text-sm text-[#958579]">
                                Nilai pendapatan dan perubahan dibanding bulan sebelumnya.
                            </p>
                        </div>
                        <div className="overflow-x-auto">
                            <table className="w-full min-w-[680px] border-collapse text-left">
                                <thead>
                                    <tr className="border-y border-[#f0eae5] text-xs font-semibold uppercase tracking-wide text-[#958579]">
                                        <th className="px-3 py-3">Minggu</th>
                                        <th className="px-3 py-3 text-right">{monthLabel}</th>
                                        <th className="px-3 py-3 text-right">{previousMonthLabel}</th>
                                        <th className="px-3 py-3 text-right">Selisih</th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-[#f2ede9]">
                                    {weeklySales.map((week) => (
                                        <tr key={week.label} className="text-sm">
                                            <td className="px-3 py-3 text-[#59483c]">{week.label}</td>
                                            <td className="px-3 py-3 text-right text-[#75665a]">
                                                {formatCurrency(week.revenue)}
                                            </td>
                                            <td className="px-3 py-3 text-right text-[#75665a]">
                                                {formatCurrency(week.previousRevenue)}
                                            </td>
                                            <td
                                                className={`px-3 py-3 text-right font-medium ${week.revenue >= week.previousRevenue ? 'text-emerald-700' : 'text-red-700'}`}
                                            >
                                                {week.revenue >= week.previousRevenue ? '+' : '−'}
                                                {formatCurrency(Math.abs(week.revenue - week.previousRevenue))}
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                                <tfoot>
                                    <tr className="border-t-2 border-[#eee7e1] text-sm font-semibold">
                                        <td className="px-3 py-3">Total</td>
                                        <td className="px-3 py-3 text-right">{formatCurrency(totalRevenue)}</td>
                                        <td className="px-3 py-3 text-right">{formatCurrency(previousRevenue)}</td>
                                        <td
                                            className={`px-3 py-3 text-right ${revenueChange >= 0 ? 'text-emerald-700' : 'text-red-700'}`}
                                        >
                                            {revenueChange >= 0 ? '+' : '−'}
                                            {formatCurrency(Math.abs(revenueChange))}
                                        </td>
                                    </tr>
                                </tfoot>
                            </table>
                        </div>
                    </section>
                </main>
            </AdminLayout>
        </>
    );
}
