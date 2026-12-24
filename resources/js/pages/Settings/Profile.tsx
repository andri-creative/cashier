import { Head } from '@inertiajs/react';

import ProfileSettings from '@/features/settings/components/ProfileSettings';
import SettingsLayout from '@/features/settings/components/SettingsLayout';

interface Props {
    profile: {
        name: string;
        email: string;
    };
}

export default function Profile({ profile }: Props) {
    return (
        <>
            <Head title="Profil | Pengaturan" />
            <SettingsLayout>
                <ProfileSettings profile={profile} />
            </SettingsLayout>
        </>
    );
}
