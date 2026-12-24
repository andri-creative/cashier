interface User {
    id: number;
    name: string;
    email: string;
    password: string;
    role?: string;
}

export const users: User[] = [
    {
        id: 1,
        name: 'John Doe',
        email: 'john.doe@example.com',
        password: '1qaz2wsx',
        role: 'admin',
    },
    {
        id: 2,
        name: 'Jane Smith',
        email: 'jene@mail.com',
        password: '1qaz2wsx',
        role: 'kasir',
    },
];
