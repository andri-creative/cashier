import type { CSSProperties } from 'react';

import { formatCurrency } from '@/features/pos/lib/currency';
import type { StaffReportOrder } from '@/features/reports/mocks/staff-reports';

type CashierReportPrintProps = {
    staff: { name: string; role: string; orders: StaffReportOrder[] };
    periodLabel: string;
    dateLabel: string;
    total: number;
    average: number;
};

export default function CashierReportPrint({ staff, periodLabel, dateLabel, total, average }: CashierReportPrintProps) {
    return (
        <>
            <style>{`@media screen { #cashier-report-print { display: none; } } @media print { body * { visibility: hidden !important; } #cashier-report-print, #cashier-report-print * { visibility: visible !important; } #cashier-report-print { display: block !important; position: absolute; inset: 0 auto auto 0; width: 100%; padding: 24px; background: white; color: #111; font-family: Arial, sans-serif; } }`}</style>
            <article id="cashier-report-print" aria-hidden="true">
                <header style={{ borderBottom: '2px solid #333', paddingBottom: 16, marginBottom: 24 }}>
                    <p style={{ margin: 0, fontSize: 12, textTransform: 'uppercase', letterSpacing: 1 }}>
                        Laporan penjualan kasir
                    </p>
                    <h1 style={{ margin: '8px 0 4px', fontSize: 24 }}>{staff.name}</h1>
                    <p style={{ margin: 0, color: '#555' }}>
                        {staff.role} · {periodLabel} · {dateLabel}
                    </p>
                    <p style={{ margin: '6px 0 0', color: '#555', fontSize: 12 }}>
                        Dicetak{' '}
                        {new Intl.DateTimeFormat('id-ID', { dateStyle: 'full', timeStyle: 'short' }).format(new Date())}
                    </p>
                </header>
                <table style={{ width: '100%', borderCollapse: 'collapse', marginBottom: 24 }}>
                    <tbody>
                        <tr>
                            <th style={printCellLabel}>Transaksi dilayani</th>
                            <td style={printCell}>{staff.orders.length}</td>
                        </tr>
                        <tr>
                            <th style={printCellLabel}>Total penjualan</th>
                            <td style={printCell}>{formatCurrency(total)}</td>
                        </tr>
                        <tr>
                            <th style={printCellLabel}>Rata-rata transaksi</th>
                            <td style={printCell}>{formatCurrency(average)}</td>
                        </tr>
                    </tbody>
                </table>
                <h2 style={{ margin: '0 0 10px', fontSize: 16 }}>Daftar transaksi</h2>
                <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                    <thead>
                        <tr>
                            <th style={printTableHeader}>No. transaksi</th>
                            <th style={printTableHeader}>Waktu</th>
                            <th style={printTableHeader}>Produk</th>
                            <th style={{ ...printTableHeader, textAlign: 'right' }}>Total</th>
                        </tr>
                    </thead>
                    <tbody>
                        {staff.orders.map((order) => (
                            <tr key={order.number}>
                                <td style={printCell}>{order.number}</td>
                                <td style={printCell}>{order.time}</td>
                                <td style={printCell}>{order.items}</td>
                                <td style={{ ...printCell, textAlign: 'right' }}>{formatCurrency(order.total)}</td>
                            </tr>
                        ))}
                    </tbody>
                    <tfoot>
                        <tr>
                            <th colSpan={3} style={{ ...printTableHeader, textAlign: 'right' }}>
                                Total penjualan
                            </th>
                            <th style={{ ...printTableHeader, textAlign: 'right' }}>{formatCurrency(total)}</th>
                        </tr>
                    </tfoot>
                </table>
            </article>
        </>
    );
}

const printCellLabel: CSSProperties = {
    border: '1px solid #bbb',
    padding: '9px 10px',
    textAlign: 'left',
    width: '40%',
};
const printCell: CSSProperties = { border: '1px solid #bbb', padding: '9px 10px', textAlign: 'left' };
const printTableHeader: CSSProperties = {
    border: '1px solid #999',
    padding: '9px 10px',
    textAlign: 'left',
    background: '#f1f1f1',
};
