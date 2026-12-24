export interface StoreSettings {
    storeName: string;
    address: string;
    phone: string;
    receiptFooter: string;
    tableCount: number;
    showCustomerName: boolean;
    showTableSelection: boolean;
    showTakeaway: boolean;
    showPromoCode: boolean;
    cashEnabled: boolean;
    qrisEnabled: boolean;
}

const storageKey = 'cashier-store-settings';

const defaultSettings: StoreSettings = {
    storeName: 'Kasir.',
    address: '',
    phone: '',
    receiptFooter: 'Terima kasih sudah berbelanja.',
    tableCount: 12,
    showCustomerName: true,
    showTableSelection: true,
    showTakeaway: true,
    showPromoCode: true,
    cashEnabled: true,
    qrisEnabled: true,
};

export function getStoreSettings(): StoreSettings {
    if (typeof window === 'undefined') return defaultSettings;

    try {
        const storedSettings = window.localStorage.getItem(storageKey);
        return storedSettings
            ? { ...defaultSettings, ...(JSON.parse(storedSettings) as Partial<StoreSettings>) }
            : defaultSettings;
    } catch {
        return defaultSettings;
    }
}

export function saveStoreSettings(settings: StoreSettings) {
    window.localStorage.setItem(storageKey, JSON.stringify(settings));
}
