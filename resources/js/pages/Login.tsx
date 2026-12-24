import Index from '@/features/auth/components/LoginForm/LoginForm';
import { Head } from '@inertiajs/react';

interface Props {
    laravelVersion: string;
}

export default function Login({ laravelVersion }: Props) {
    return (
        <>
            <Head title="Login" />
            <Index laravelVersion={laravelVersion} />
        </>
    );
}
