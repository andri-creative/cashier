import type { ReactNode } from 'react';

type PageHeaderProps = {
    section: string;
    title: string;
    description: string;
    actions?: ReactNode;
};

export default function PageHeader({ section, title, description, actions }: PageHeaderProps) {
    return (
        <header className="mb-7 flex flex-col gap-4 border-b border-[#eee8e2] pb-6 sm:flex-row sm:items-center sm:justify-between">
            <div className="min-w-0">
                <p className="text-xs font-semibold uppercase tracking-[0.14em] text-orange-600">{section}</p>
                <h1 className="mt-1.5 text-2xl font-semibold tracking-tight sm:text-3xl">{title}</h1>
                <p className="mt-1 text-sm text-[#8b7b6e]">{description}</p>
            </div>
            {actions && <div className="flex shrink-0 flex-wrap gap-2">{actions}</div>}
        </header>
    );
}
