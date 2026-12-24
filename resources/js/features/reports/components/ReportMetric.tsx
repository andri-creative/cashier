import type { LucideIcon } from 'lucide-react';

type ReportMetricProps = {
    label: string;
    value: string;
    detail: string;
    icon: LucideIcon;
};

export default function ReportMetric({ label, value, detail, icon: Icon }: ReportMetricProps) {
    return (
        <div className="min-h-28 rounded-xl border border-[#eee7e1] bg-white p-4">
            <div className="flex items-center justify-between gap-2">
                <p className="text-[13px] font-medium text-[#75665a]">{label}</p>
                <span className="flex size-8 shrink-0 items-center justify-center rounded-lg bg-[#fff0e4] text-orange-700">
                    <Icon size={15} />
                </span>
            </div>
            <p className="mt-3 break-words text-lg font-bold tracking-tight sm:text-xl">{value}</p>
            <p className="mt-1 line-clamp-2 text-[11px] leading-4 text-[#958579]">{detail}</p>
        </div>
    );
}
