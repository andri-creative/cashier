import { Head, Link, usePage } from '@inertiajs/react';
import { ArrowLeft, Clock3, FileSpreadsheet, Printer, ReceiptText, Wallet } from 'lucide-react';

import CashierReportPrint from '@/features/reports/components/CashierReportPrint';

import ReportMetric from '@/features/reports/components/ReportMetric';
import { staffReports } from '@/features/reports/mocks/staff-reports';
import { formatCurrency } from '@/features/pos/lib/currency';
import AdminLayout from '@/layouts/AdminLayout';

export default function ReportShow() {
    const { url } = usePage();
    const params = new URLSearchParams(url.split('?')[1] ?? '');
    const staff = staffReports.find((report) => report.id === params.get('staff')) ?? staffReports[0];
    const date = params.get('date') ?? new Date().toISOString().slice(0, 10);
    const start = params.get('start') ?? date;
    const end = params.get('end') ?? date;
    const period = params.get('period') ?? 'daily';
    const dateFormat = new Intl.DateTimeFormat('id-ID', { dateStyle: start === end ? 'full' : 'medium' });
    const dateLabel =
        start === end
            ? dateFormat.format(new Date(`${start}T12:00:00`))
            : `${dateFormat.format(new Date(`${start}T12:00:00`))} – ${dateFormat.format(new Date(`${end}T12:00:00`))}`;
    const periodLabel = period === 'weekly' ? 'Mingguan' : period === 'monthly' ? 'Bulanan' : 'Harian';
    const total = staff.orders.reduce((sum, order) => sum + order.total, 0);
    const average = staff.orders.length ? Math.round(total / staff.orders.length) : 0;

    function exportExcel() {
        const rows = [
            ['Laporan penjualan kasir', staff.name],
            ['Periode', `${periodLabel} · ${dateLabel}`],
            [],
            ['Nomor transaksi', 'Waktu', 'Produk dilayani', 'Total'],
            ...staff.orders.map((order) => [order.number, order.time, order.items, String(order.total)]),
            ['Total', '', '', String(total)],
        ];
        const csv = rows.map((row) => row.map((cell) => `"${cell.replaceAll('"', '""')}"`).join(',')).join('\r\n');
        const blob = new Blob(['\ufeff', csv], { type: 'text/csv;charset=utf-8' });
        const url = URL.createObjectURL(blob);
        const link = document.createElement('a');
        link.href = url;
        link.download = `laporan-${staff.id}-${start}-${end}.csv`;
        link.click();
        URL.revokeObjectURL(url);
    }

    return (
        <>
            <Head title={`Laporan ${staff.name} | Admin`} />
            <AdminLayout>
                <main className="mx-auto max-w-6xl space-y-5 text-[#30251f]">
                    <Link
                        href="/admin/reports"
                        className="inline-flex items-center gap-2 rounded-lg text-sm font-medium text-[#75665a] transition hover:text-orange-700"
                    >
                        <ArrowLeft size={16} /> Kembali ke laporan
                    </Link>

                    <header className="flex flex-col gap-4 rounded-2xl border border-[#eee7e1] bg-white p-4 shadow-sm sm:flex-row sm:items-center sm:justify-between sm:p-5">
                        <div className="min-w-0">
                            <p className="text-xs font-semibold uppercase tracking-[0.12em] text-orange-700">
                                Detail laporan kasir
                            </p>
                            <div className="mt-1.5 flex flex-wrap items-center gap-x-2 gap-y-1">
                                <h1 className="text-xl font-semibold tracking-tight sm:text-2xl">{staff.name}</h1>
                                <span className="rounded-full bg-[#fff0e4] px-2.5 py-1 text-xs font-medium text-orange-800">
                                    {staff.role}
                                </span>
                            </div>
                            <p className="mt-1.5 text-sm text-[#8b7b6e]">
                                {periodLabel} <span aria-hidden="true">·</span> {dateLabel}
                            </p>
                        </div>
                        <div className="flex flex-wrap gap-2">
                            <button
                                type="button"
                                onClick={exportExcel}
                                className="inline-flex h-10 w-fit shrink-0 items-center justify-center gap-2 rounded-xl border border-[#eae3dd] bg-white px-3.5 text-sm font-semibold text-[#59483c] shadow-sm transition hover:border-orange-300 hover:bg-[#fffaf6] hover:text-orange-800"
                            >
                                <FileSpreadsheet size={16} /> Unduh Excel
                            </button>
                            <button
                                type="button"
                                onClick={() => window.print()}
                                className="inline-flex h-10 w-fit shrink-0 items-center justify-center gap-2 rounded-xl bg-orange-600 px-3.5 text-sm font-semibold text-white shadow-sm transition hover:bg-orange-700"
                            >
                                <Printer size={16} /> Cetak / PDF
                            </button>
                        </div>
                    </header>

                    <CashierReportPrint
                        staff={staff}
                        periodLabel={periodLabel}
                        dateLabel={dateLabel}
                        total={total}
                        average={average}
                    />

                    <section
                        aria-label="Ringkasan transaksi kasir"
                        className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3"
                    >
                        <ReportMetric
                            label="Transaksi dilayani"
                            value={`${staff.orders.length}`}
                            detail={dateLabel}
                            icon={ReceiptText}
                        />
                        <ReportMetric
                            label="Total penjualan"
                            value={formatCurrency(total)}
                            detail="Semua transaksi pada periode ini"
                            icon={Wallet}
                        />
                        <ReportMetric
                            label="Rata-rata transaksi"
                            value={formatCurrency(average)}
                            detail="Nilai rata-rata per transaksi"
                            icon={Clock3}
                        />
                    </section>

                    <section className="overflow-hidden rounded-2xl border border-[#eee7e1] bg-white">
                        <div className="flex flex-col gap-1 border-b border-[#f0eae5] px-4 py-4 sm:flex-row sm:items-end sm:justify-between sm:px-5">
                            <div>
                                <h2 className="font-semibold">Daftar transaksi</h2>
                                <p className="mt-1 text-xs text-[#958579]">
                                    Transaksi yang dilayani kasir pada periode terpilih
                                </p>
                            </div>
                            <span className="text-xs font-medium text-[#75665a]">{staff.orders.length} transaksi</span>
                        </div>
                        {staff.orders.length ? (
                            <div className="overflow-x-auto">
                                <table className="w-full min-w-[620px] border-collapse text-left">
                                    <thead className="bg-[#fcfbfa] text-[11px] font-semibold uppercase tracking-wide text-[#958579]">
                                        <tr>
                                            <th className="px-4 py-3 sm:px-5">No. transaksi</th>
                                            <th className="px-4 py-3">Waktu</th>
                                            <th className="px-4 py-3">Produk</th>
                                            <th className="px-4 py-3 text-right sm:px-5">Total</th>
                                        </tr>
                                    </thead>
                                    <tbody className="divide-y divide-[#f2ede9]">
                                        {staff.orders.map((order) => (
                                            <tr key={order.number} className="text-sm transition hover:bg-[#fffdfb]">
                                                <td className="whitespace-nowrap px-4 py-3.5 font-semibold text-[#59483c] sm:px-5">
                                                    {order.number}
                                                </td>
                                                <td className="whitespace-nowrap px-4 py-3.5 text-[#75665a]">
                                                    {order.time}
                                                </td>
                                                <td className="px-4 py-3.5 leading-5 text-[#75665a]">{order.items}</td>
                                                <td className="whitespace-nowrap px-4 py-3.5 text-right font-semibold sm:px-5">
                                                    {formatCurrency(order.total)}
                                                </td>
                                            </tr>
                                        ))}
                                    </tbody>
                                    <tfoot className="border-t border-[#eee7e1] bg-[#fcfbfa]">
                                        <tr>
                                            <th
                                                colSpan={3}
                                                className="px-4 py-3 text-right text-sm font-semibold sm:px-5"
                                            >
                                                Total penjualan
                                            </th>
                                            <th className="whitespace-nowrap px-4 py-3 text-right text-sm font-bold text-orange-800 sm:px-5">
                                                {formatCurrency(total)}
                                            </th>
                                        </tr>
                                    </tfoot>
                                </table>
                            </div>
                        ) : (
                            <div className="px-5 py-12 text-center">
                                <p className="text-sm font-medium">Belum ada transaksi</p>
                                <p className="mt-1 text-xs text-[#958579]">
                                    Tidak ada transaksi kasir pada periode ini.
                                </p>
                            </div>
                        )}
                    </section>
                </main>
            </AdminLayout>
        </>
    );
}
