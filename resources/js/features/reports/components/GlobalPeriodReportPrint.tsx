import type { CSSProperties } from 'react';

import { formatCurrency } from '@/features/pos/lib/currency';

export type PeriodStaffSummary = {
    id: string;
    name: string;
    role: string;
    revenue: number;
    transactions: number;
};

type GlobalPeriodReportPrintProps = {
    periodLabel: string;
    revenue: number;
    transactions: number;
    averageTransaction: number;
    productsSold: number;
    staff: PeriodStaffSummary[];
};

export default function GlobalPeriodReportPrint({
    periodLabel,
    revenue,
    transactions,
    averageTransaction,
    productsSold,
    staff,
}: GlobalPeriodReportPrintProps) {
    return (
        <>
            <style>{`@media screen { #global-period-print { display: none; } } @media print { body * { visibility: hidden !important; } #global-period-print, #global-period-print * { visibility: visible !important; } #global-period-print { display: block !important; position: absolute; inset: 0 auto auto 0; width: 100%; padding: 24px; background: white; color: #111; font-family: Arial, sans-serif; } }`}</style>
            <article id="global-period-print" aria-hidden="true">
                <header style={{ borderBottom: '2px solid #333', paddingBottom: 16, marginBottom: 24 }}>
                    <p style={{ margin: 0, fontSize: 12, textTransform: 'uppercase', letterSpacing: 1 }}>
                        Laporan penjualan global
                    </p>
                    <h1 style={{ margin: '8px 0 4px', fontSize: 24 }}>Ringkasan penjualan semua kasir</h1>
                    <p style={{ margin: 0, color: '#555' }}>Periode {periodLabel}</p>
                    <p style={{ margin: '6px 0 0', color: '#555', fontSize: 12 }}>
                        Dicetak{' '}
                        {new Intl.DateTimeFormat('id-ID', { dateStyle: 'full', timeStyle: 'short' }).format(new Date())}
                    </p>
                </header>
                <h2 style={{ margin: '0 0 10px', fontSize: 16 }}>Ringkasan global</h2>
                <table style={{ width: '100%', borderCollapse: 'collapse', marginBottom: 28 }}>
                    <tbody>
                        <tr>
                            <th style={cellLabel}>Total penjualan</th>
                            <td style={cellValue}>{formatCurrency(revenue)}</td>
                        </tr>
                        <tr>
                            <th style={cellLabel}>Jumlah transaksi</th>
                            <td style={cellValue}>{transactions}</td>
                        </tr>
                        <tr>
                            <th style={cellLabel}>Rata-rata transaksi</th>
                            <td style={cellValue}>{formatCurrency(averageTransaction)}</td>
                        </tr>
                        <tr>
                            <th style={cellLabel}>Produk terjual</th>
                            <td style={cellValue}>{productsSold} unit</td>
                        </tr>
                    </tbody>
                </table>
                <h2 style={{ margin: '0 0 10px', fontSize: 16 }}>Rincian per kasir</h2>
                <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                    <thead>
                        <tr>
                            <th style={tableHeader}>Kasir</th>
                            <th style={tableHeader}>Peran</th>
                            <th style={tableHeader}>Transaksi</th>
                            <th style={{ ...tableHeader, textAlign: 'right' }}>Penjualan</th>
                        </tr>
                    </thead>
                    <tbody>
                        {staff.map((item) => (
                            <tr key={item.id}>
                                <td style={tableCell}>{item.name}</td>
                                <td style={tableCell}>{item.role}</td>
                                <td style={tableCell}>{item.transactions}</td>
                                <td style={{ ...tableCell, textAlign: 'right' }}>{formatCurrency(item.revenue)}</td>
                            </tr>
                        ))}
                    </tbody>
                    <tfoot>
                        <tr>
                            <th colSpan={2} style={tableHeader}>
                                Total global
                            </th>
                            <th style={tableHeader}>{transactions}</th>
                            <th style={{ ...tableHeader, textAlign: 'right' }}>{formatCurrency(revenue)}</th>
                        </tr>
                    </tfoot>
                </table>
            </article>
        </>
    );
}

const cellLabel: CSSProperties = { border: '1px solid #bbb', padding: '9px 10px', textAlign: 'left', width: '40%' };
const cellValue: CSSProperties = { border: '1px solid #bbb', padding: '9px 10px' };
const tableHeader: CSSProperties = {
    border: '1px solid #999',
    padding: '9px 10px',
    textAlign: 'left',
    background: '#f1f1f1',
};
const tableCell: CSSProperties = { border: '1px solid #bbb', padding: '9px 10px' };
