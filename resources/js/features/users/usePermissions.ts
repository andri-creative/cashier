import { usePage } from '@inertiajs/react';

interface SharedProps extends Record<string, unknown> {
    permissions: string[];
}

export function usePermissions() {
    return usePage<SharedProps>().props.permissions ?? [];
}
