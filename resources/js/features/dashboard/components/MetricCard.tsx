import type { LucideIcon } from 'lucide-react';

type MetricCardProps = { label: string; value: string; detail: string; icon: LucideIcon };

export default function MetricCard({ label, value, detail, icon: Icon }: MetricCardProps) {
    return (
        <div className="flex min-h-32 min-w-0 flex-col rounded-2xl border border-[#eee7e1] bg-white p-4 shadow-sm md:p-3 xl:p-5">
            <div className="flex items-center justify-between gap-3">
                <p className="min-w-0 text-xs font-medium leading-4 text-[#75665a] xl:text-sm">{label}</p>
                <span className="flex size-8 shrink-0 items-center justify-center rounded-lg bg-[#fff0e4] text-orange-700">
                    <Icon size={15} strokeWidth={1.8} />
                </span>
            </div>
            <p className="mt-auto break-words pt-3 text-base font-bold tracking-tight md:text-sm xl:text-xl">{value}</p>
            <p className="mt-1 text-[11px] leading-4 text-[#958579]">{detail}</p>
        </div>
    );
}
