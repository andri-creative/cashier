export type UserRole = string;

export type Permission = string;

export interface ManagedRole {
    id: string | number;
    name: string;
    description: string | null;
    permissions: Permission[] | '*';
    system: boolean;
}

export interface PermissionGroup {
    label: string;
    permissions: { id: Permission; label: string }[];
}

export interface ManagedUser {
    id: number;
    name: string;
    email: string;
    role: string;
    deletedAt?: string;
}
