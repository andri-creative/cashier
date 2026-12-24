import { useMemo, useState } from 'react';
import { Head } from '@inertiajs/react';
import { FileSpreadsheet, Printer, ReceiptText, ShoppingBag, Wallet } from 'lucide-react';

import ReportCalendar from '@/features/reports/components/ReportCalendar';
import PageHeader from '@/features/admin/components/PageHeader';
import GlobalPeriodReportPrint from '@/features/reports/components/GlobalPeriodReportPrint';
import ReportMetric from '@/features/reports/components/ReportMetric';
import StaffSummaryCard from '@/features/reports/components/StaffSummaryCard';
import { createSampleReport, currentDateValue, getWeekRange, toLocalDate } from '@/features/reports/lib/report-period';
import { staffReports } from '@/features/reports/mocks/staff-reports';
import type { ReportDateRange, ReportPeriod } from '@/features/reports/types';
import { formatCurrency } from '@/features/pos/lib/currency';
import AdminLayout from '@/layouts/AdminLayout';

export default function ReportIndex() {
    const [date, setDate] = useState(currentDateValue);
    const [period, setPeriod] = useState<ReportPeriod>('daily');
    const [weekRange, setWeekRange] = useState(() => getWeekRange(currentDateValue()));

    const range = useMemo<ReportDateRange>(() => {
        if (period === 'weekly') return weekRange;
        if (period === 'monthly') {
            const selected = new Date(`${date}T12:00:00`);
            return {
                start: `${date.slice(0, 7)}-01`,
                end: `${date.slice(0, 7)}-${String(new Date(selected.getFullYear(), selected.getMonth() + 1, 0).getDate()).padStart(2, '0')}`,
            };
        }
        return { start: date, end: date };
    }, [date, period, weekRange]);

    const reports = useMemo(() => {
        const summaries = [];
        const current = new Date(`${range.start}T12:00:00`);
        const last = new Date(`${range.end}T12:00:00`);
        while (current <= last) {
            summaries.push(createSampleReport(toLocalDate(current)));
            current.setDate(current.getDate() + 1);
        }
        return summaries;
    }, [range]);

    const totalRevenue = reports.reduce((total, report) => total + report.revenue, 0);
    const totalTransactions = reports.reduce((total, report) => total + report.transactions, 0);
    const totalProducts = reports.reduce((total, report) => total + report.productsSold, 0);
    const averageTransaction = totalTransactions ? Math.round(totalRevenue / totalTransactions) : 0;
    const dateLabel =
        period === 'daily'
            ? new Intl.DateTimeFormat('id-ID', { dateStyle: 'full' }).format(new Date(`${date}T12:00:00`))
            : period === 'monthly'
              ? new Intl.DateTimeFormat('id-ID', { month: 'long', year: 'numeric' }).format(
                    new Date(`${date}T12:00:00`),
                )
              : `${new Intl.DateTimeFormat('id-ID', { dateStyle: 'medium' }).format(new Date(`${range.start}T12:00:00`))} – ${new Intl.DateTimeFormat('id-ID', { dateStyle: 'medium' }).format(new Date(`${range.end}T12:00:00`))}`;
    const staffSummaries = staffReports.slice(0, 4).map((staff) => ({
        ...staff,
        revenue: Math.round(totalRevenue * staff.share),
        transactions: Math.round(totalTransactions * staff.share),
    }));
    const staffColumns =
        staffSummaries.length === 3 || staffSummaries.length === 4
            ? 'grid-cols-1 sm:grid-cols-2 xl:grid-cols-3'
            : staffSummaries.length === 2
              ? 'grid-cols-1 sm:grid-cols-2'
              : 'grid-cols-1';

    function changePeriod(nextPeriod: ReportPeriod) {
        setPeriod(nextPeriod);
        if (nextPeriod === 'weekly') setWeekRange(getWeekRange(date));
    }

    function downloadReportExcel() {
        const rows = [
            ['Laporan penjualan global', dateLabel],
            [],
            ['Ringkasan global'],
            ['Total penjualan', String(totalRevenue)],
            ['Jumlah transaksi', String(totalTransactions)],
            ['Rata-rata transaksi', String(averageTransaction)],
            ['Produk terjual', String(totalProducts)],
            [],
            ['Rincian per kasir'],
            ['Nama kasir', 'Peran', 'Transaksi', 'Total penjualan'],
            ...staffSummaries.map((staff) => [
                staff.name,
                staff.role,
                String(staff.transactions),
                String(staff.revenue),
            ]),
            ['Total global', '', String(totalTransactions), String(totalRevenue)],
        ];
        const csv = rows.map((row) => row.map((cell) => `"${cell.replaceAll('"', '""')}"`).join(',')).join('\r\n');
        const blob = new Blob(['\ufeff', csv], { type: 'text/csv;charset=utf-8' });
        const url = URL.createObjectURL(blob);
        const link = document.createElement('a');
        link.href = url;
        link.download = `laporan-global-${period}-${range.start}-${range.end}.csv`;
        link.click();
        URL.revokeObjectURL(url);
    }

    return (
        <>
            <Head title="Laporan penjualan | Admin" />
            <AdminLayout>
                <main className="text-[#30251f]">
                    <PageHeader
                        section="Laporan / Penjualan"
                        title="Laporan penjualan"
                        description="Ringkasan global dan penjualan per kasir."
                        actions={
                            period !== 'daily' ? (
                                <>
                                    <button
                                        type="button"
                                        onClick={downloadReportExcel}
                                        className="inline-flex h-10 w-fit items-center justify-center gap-2 rounded-xl border border-[#eae3dd] bg-white px-3.5 text-sm font-semibold text-[#59483c] shadow-sm transition hover:border-orange-300 hover:bg-[#fffaf6] hover:text-orange-800"
                                    >
                                        <FileSpreadsheet size={16} /> Unduh Excel
                                    </button>
                                    <button
                                        type="button"
                                        onClick={() => window.print()}
                                        className="inline-flex h-10 w-fit items-center justify-center gap-2 rounded-xl bg-orange-600 px-3.5 text-sm font-semibold text-white shadow-sm transition hover:bg-orange-700"
                                    >
                                        <Printer size={16} /> Cetak / PDF
                                    </button>
                                </>
                            ) : undefined
                        }
                    />

                    <GlobalPeriodReportPrint
                        periodLabel={dateLabel}
                        revenue={totalRevenue}
                        transactions={totalTransactions}
                        averageTransaction={averageTransaction}
                        productsSold={totalProducts}
                        staff={staffSummaries}
                    />

                    <div className="grid items-start gap-5 lg:grid-cols-[minmax(0,1fr)_320px] xl:grid-cols-[minmax(0,1fr)_360px] xl:gap-6">
                        <div className="min-w-0 space-y-5">
                            <section aria-labelledby="global-report-heading">
                                <div className="mb-3 flex items-end justify-between gap-3">
                                    <div>
                                        <h2 id="global-report-heading" className="text-base font-semibold">
                                            Ringkasan global
                                        </h2>
                                        <p className="mt-1 text-xs text-[#958579]">Gabungan penjualan seluruh kasir</p>
                                    </div>
                                    <span className="rounded-full bg-[#fff0e4] px-2.5 py-1 text-[11px] font-semibold text-orange-800">
                                        Semua kasir
                                    </span>
                                </div>
                                <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
                                    <ReportMetric
                                        label="Total penjualan"
                                        value={formatCurrency(totalRevenue)}
                                        detail={dateLabel}
                                        icon={Wallet}
                                    />
                                    <ReportMetric
                                        label="Transaksi"
                                        value={`${totalTransactions}`}
                                        detail="pada periode terpilih"
                                        icon={ReceiptText}
                                    />
                                    <ReportMetric
                                        label="Rata-rata transaksi"
                                        value={formatCurrency(averageTransaction)}
                                        detail="nilai per transaksi"
                                        icon={Wallet}
                                    />
                                    <ReportMetric
                                        label="Produk terjual"
                                        value={`${totalProducts}`}
                                        detail="unit pada periode ini"
                                        icon={ShoppingBag}
                                    />
                                </div>
                            </section>

                            <section
                                aria-labelledby="staff-report-heading"
                                className="rounded-2xl border border-[#eee7e1] bg-[#fcfbfa] p-4 sm:p-5"
                            >
                                <div className="mb-4">
                                    <h2 id="staff-report-heading" className="text-base font-semibold">
                                        Ringkasan per kasir
                                    </h2>
                                    <p className="mt-1 text-xs text-[#958579]">
                                        Penjualan tiap kasir pada periode terpilih
                                    </p>
                                </div>
                                <div className={`grid gap-3 ${staffColumns}`}>
                                    {staffSummaries.map((staff) => (
                                        <StaffSummaryCard
                                            key={staff.id}
                                            href={`/admin/reports/show?staff=${staff.id}&start=${range.start}&end=${range.end}&period=${period}`}
                                            name={staff.name}
                                            role={staff.role}
                                            revenue={staff.revenue}
                                            transactions={staff.transactions}
                                            dateLabel={dateLabel}
                                        />
                                    ))}
                                </div>
                            </section>
                        </div>

                        <ReportCalendar
                            period={period}
                            date={date}
                            weekRange={weekRange}
                            dateLabel={dateLabel}
                            onPeriodChange={changePeriod}
                            onDateChange={setDate}
                            onWeekRangeChange={setWeekRange}
                        />
                    </div>
                </main>
            </AdminLayout>
        </>
    );
}
