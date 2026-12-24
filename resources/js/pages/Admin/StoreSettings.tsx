import { Head } from '@inertiajs/react';

import PageHeader from '@/features/admin/components/PageHeader';
import StoreSettingsForm from '@/features/settings/components/StoreSettings';
import AdminLayout from '@/layouts/AdminLayout';

export default function AdminStoreSettings() {
    return (
        <>
            <Head title="Pengaturan toko & POS | Admin" />
            <AdminLayout>
                <main className="text-[#30251f]">
                    <PageHeader
                        section="Manajemen / Pengaturan"
                        title="Pengaturan toko & POS"
                        description="Atur identitas toko dan informasi yang tampil pada kasir."
                    />
                    <StoreSettingsForm />
                </main>
            </AdminLayout>
        </>
    );
}
