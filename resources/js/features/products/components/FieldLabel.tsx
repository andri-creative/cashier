import type { ReactNode } from 'react';

export default function FieldLabel({ children }: { children: ReactNode }) {
    return <span className="text-[13px] font-semibold text-[#59483c]">{children}</span>;
}
