import { ChevronDown } from 'lucide-react';

import { getCategories } from '../products/category-storage';
import type { ProductCategory } from '../pos/types';

type ProductCategorySelectProps = {
    value: ProductCategory;
    onChange: (category: ProductCategory) => void;
    includeAll?: boolean;
    className?: string;
    ariaLabel: string;
};

export default function ProductCategorySelect({
    value,
    onChange,
    includeAll = false,
    className = '',
    ariaLabel,
}: ProductCategorySelectProps) {
    const categories = getCategories().filter((category) => category.isActive || category.id === value);

    return (
        <span className="relative block">
            <select
                value={value}
                onChange={(event) => onChange(event.target.value as ProductCategory)}
                aria-label={ariaLabel}
                className={`appearance-none pr-10 ${className}`}
            >
                {includeAll && <option value="all">Semua kategori</option>}
                {categories.map((category) => (
                    <option key={category.id} value={category.id}>
                        {category.name}
                    </option>
                ))}
            </select>
            <ChevronDown
                size={16}
                aria-hidden="true"
                className="pointer-events-none absolute right-3.5 top-1/2 -translate-y-1/2 text-[#8b7b6e]"
            />
        </span>
    );
}
