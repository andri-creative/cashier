import { Head } from '@inertiajs/react';

import SecuritySettings from '@/features/settings/components/SecuritySettings';
import SettingsLayout from '@/features/settings/components/SettingsLayout';

export default function Security() {
    return (
        <>
            <Head title="Keamanan | Pengaturan" />
            <SettingsLayout>
                <SecuritySettings />
            </SettingsLayout>
        </>
    );
}
