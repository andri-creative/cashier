import { Head } from '@inertiajs/react';

import SettingsLayout from '@/features/settings/components/SettingsLayout';
import SummarySettings from '@/features/settings/components/SummarySettings';

export default function Settings() {
    return (
        <>
            <Head title="Pengaturan" />
            <SettingsLayout>
                <SummarySettings />
            </SettingsLayout>
        </>
    );
}
