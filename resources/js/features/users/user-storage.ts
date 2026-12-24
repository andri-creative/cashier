import { users as demoUsers } from '@/features/auth/mocks/users.mock';
import type { ManagedUser } from './types';

const storageKey = 'cashier-managed-users';

const defaultUsers: ManagedUser[] = demoUsers.map(({ id, name, email, role }) => ({
    id,
    name,
    email,
    role: role === 'admin' ? 'admin' : 'kasir',
}));

export function getUsers(): ManagedUser[] {
    if (typeof window === 'undefined') return defaultUsers;

    try {
        const storedUsers = window.localStorage.getItem(storageKey);
        return storedUsers ? (JSON.parse(storedUsers) as ManagedUser[]) : defaultUsers;
    } catch {
        return defaultUsers;
    }
}

export function saveUsers(users: ManagedUser[]) {
    window.localStorage.setItem(storageKey, JSON.stringify(users));
}
