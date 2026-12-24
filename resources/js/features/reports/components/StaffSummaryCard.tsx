import { Link } from '@inertiajs/react';
import { ChevronRight, UserRound } from 'lucide-react';

import { formatCurrency } from '@/features/pos/lib/currency';

type StaffSummaryCardProps = {
    href: string;
    name: string;
    role: string;
    revenue: number;
    transactions: number;
    dateLabel: string;
};

export default function StaffSummaryCard({
    href,
    name,
    role,
    revenue,
    transactions,
    dateLabel,
}: StaffSummaryCardProps) {
    return (
        <Link
            href={href}
            aria-label={`Lihat transaksi yang dilayani ${name}`}
            className="rounded-xl border border-[#eee7e1] border-l-4 border-l-orange-300 bg-white p-3 text-left transition hover:border-orange-300 hover:shadow-sm focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-orange-100 sm:p-4"
        >
            <div className="flex items-center justify-between gap-3">
                <p className="truncate text-[11px] font-semibold text-[#75665a]">
                    {name} · {role}
                </p>
                <span className="flex size-8 shrink-0 items-center justify-center rounded-lg bg-[#fff0e4] text-orange-700">
                    <UserRound size={15} />
                </span>
            </div>
            <p className="mt-3 text-base font-bold tracking-tight">{formatCurrency(revenue)}</p>
            <p className="mt-1 text-[10px] text-[#958579]">
                {transactions} transaksi · {dateLabel}
            </p>
            <p className="mt-2 flex items-center gap-1 text-[10px] font-semibold text-orange-700">
                Lihat detail transaksi <ChevronRight size={13} />
            </p>
        </Link>
    );
}
