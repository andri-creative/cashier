import { useEffect, useState } from 'react';
import { ChevronDown, Tag, X } from 'lucide-react';

interface OrderDetailsProps {
    showCustomerName: boolean;
    showTableSelection: boolean;
    showPromoCode: boolean;
    tableCount: number;
    showTakeaway: boolean;
    customerName: string;
    tableNumber: string;
    promoCode: string;
    promoApplied: boolean;
    promoError: string;
    onCustomerNameChange: (value: string) => void;
    onTableNumberChange: (value: string) => void;
    onPromoCodeChange: (value: string) => void;
    onApplyPromo: () => boolean;
}

export default function OrderDetails({
    showCustomerName,
    showTableSelection,
    showPromoCode,
    tableCount,
    showTakeaway,
    customerName,
    tableNumber,
    promoCode,
    promoApplied,
    promoError,
    onCustomerNameChange,
    onTableNumberChange,
    onPromoCodeChange,
    onApplyPromo,
}: OrderDetailsProps) {
    const [activeDialog, setActiveDialog] = useState<'table' | 'promo' | null>(null);

    useEffect(() => {
        if (!activeDialog) return;

        function closeOnEscape(event: KeyboardEvent) {
            if (event.key === 'Escape') setActiveDialog(null);
        }

        window.addEventListener('keydown', closeOnEscape);
        return () => window.removeEventListener('keydown', closeOnEscape);
    }, [activeDialog]);

    return (
        <>
            {(showCustomerName || showTableSelection || showPromoCode) && (
                <div className="space-y-2 border-b border-[#f2ede9] px-4 pb-3 sm:px-5 md:space-y-2 md:px-3 md:pb-3 xl:px-5 xl:pb-4">
                    {showCustomerName && (
                        <label className="block">
                            <span className="mb-1 block text-xs font-medium text-[#75665a] md:text-[11px] xl:text-xs">
                                Nama pelanggan
                            </span>
                            <input
                                type="text"
                                value={customerName}
                                onChange={(event) => onCustomerNameChange(event.target.value)}
                                placeholder="Masukkan nama pelanggan"
                                className="h-9 w-full rounded-lg border border-[#eae3dd] bg-white px-3 text-xs outline-none transition placeholder:text-[#b5a396] focus:border-orange-400 focus:ring-2 focus:ring-orange-100 md:h-9 md:text-xs xl:h-10"
                            />
                        </label>
                    )}
                    {(showTableSelection || showPromoCode) && (
                        <div
                            className={`grid gap-2 ${showTableSelection && showPromoCode ? 'grid-cols-2' : 'grid-cols-1'}`}
                        >
                            {showTableSelection && (
                                <button
                                    type="button"
                                    onClick={() => setActiveDialog('table')}
                                    className="flex h-10 min-w-0 items-center justify-between gap-2 rounded-lg border border-[#eae3dd] bg-white px-3 text-xs font-medium text-[#59483c] transition hover:border-orange-300 hover:bg-[#fffaf5] md:h-11 md:px-3 md:text-xs"
                                >
                                    <span className="truncate">
                                        {tableNumber === 'takeaway'
                                            ? 'Bawa pulang'
                                            : tableNumber
                                              ? `Meja ${tableNumber.padStart(2, '0')}`
                                              : 'Pilih meja'}
                                    </span>
                                    <ChevronDown size={15} className="shrink-0 text-[#9b8d82]" />
                                </button>
                            )}
                            {showPromoCode && (
                                <button
                                    type="button"
                                    onClick={() => setActiveDialog('promo')}
                                    className={`flex h-10 min-w-0 items-center justify-between gap-2 rounded-lg border px-3 text-xs font-medium transition md:h-11 md:px-3 md:text-xs ${promoApplied ? 'border-emerald-200 bg-emerald-50 text-emerald-800' : 'border-[#eae3dd] bg-white text-[#59483c] hover:border-orange-300 hover:bg-[#fffaf5]'}`}
                                >
                                    <span className="flex min-w-0 items-center gap-1.5 truncate">
                                        <Tag size={14} className="shrink-0" />
                                        <span className="truncate">{promoApplied ? 'HEMAT10 · 10%' : 'Promo'}</span>
                                    </span>
                                    {!promoApplied && <ChevronDown size={15} className="shrink-0 text-[#9b8d82]" />}
                                </button>
                            )}
                        </div>
                    )}
                </div>
            )}

            {activeDialog && (
                <div
                    className="fixed inset-0 z-50 flex items-center justify-center bg-[#30251f]/40 p-4 backdrop-blur-[2px]"
                    onMouseDown={(event) => {
                        if (event.target === event.currentTarget) setActiveDialog(null);
                    }}
                >
                    {activeDialog === 'table' ? (
                        <section
                            role="dialog"
                            aria-modal="true"
                            aria-labelledby="table-dialog-title"
                            className="w-full max-w-md rounded-2xl bg-white p-5 shadow-2xl sm:p-6"
                        >
                            <div className="mb-5 flex items-start justify-between gap-4">
                                <div>
                                    <h3 id="table-dialog-title" className="text-lg font-semibold text-[#30251f]">
                                        Pilih meja
                                    </h3>
                                    <p className="mt-1 text-sm text-[#8b7b6e]">Pilih meja untuk pesanan ini.</p>
                                </div>
                                <button
                                    type="button"
                                    aria-label="Tutup dialog"
                                    onClick={() => setActiveDialog(null)}
                                    className="flex size-9 shrink-0 items-center justify-center rounded-lg text-[#8b7b6e] hover:bg-[#f7f3ef] hover:text-[#30251f]"
                                >
                                    <X size={18} />
                                </button>
                            </div>
                            {showTakeaway && (
                                <button
                                    type="button"
                                    onClick={() => {
                                        onTableNumberChange('takeaway');
                                        setActiveDialog(null);
                                    }}
                                    className={`mb-3 flex h-12 w-full items-center rounded-xl border px-4 text-sm font-semibold transition ${tableNumber === 'takeaway' ? 'border-orange-300 bg-[#fff3e8] text-orange-800' : 'border-[#eee7e1] text-[#59483c] hover:border-orange-300'}`}
                                >
                                    Bawa pulang
                                </button>
                            )}
                            <div className="grid grid-cols-3 gap-2 sm:grid-cols-4">
                                {Array.from({ length: tableCount }, (_, index) => String(index + 1)).map((table) => (
                                    <button
                                        key={table}
                                        type="button"
                                        aria-pressed={tableNumber === table}
                                        onClick={() => {
                                            onTableNumberChange(table);
                                            setActiveDialog(null);
                                        }}
                                        className={`h-12 rounded-xl border text-sm font-semibold transition ${tableNumber === table ? 'border-orange-300 bg-[#fff3e8] text-orange-800' : 'border-[#eee7e1] text-[#59483c] hover:border-orange-300 hover:bg-[#fffaf5]'}`}
                                    >
                                        Meja {table.padStart(2, '0')}
                                    </button>
                                ))}
                            </div>
                        </section>
                    ) : (
                        <section
                            role="dialog"
                            aria-modal="true"
                            aria-labelledby="promo-dialog-title"
                            className="w-full max-w-md rounded-2xl bg-white p-5 shadow-2xl sm:p-6"
                        >
                            <div className="mb-5 flex items-start justify-between gap-4">
                                <div>
                                    <h3 id="promo-dialog-title" className="text-lg font-semibold text-[#30251f]">
                                        Gunakan promo
                                    </h3>
                                    <p className="mt-1 text-sm text-[#8b7b6e]">
                                        Masukkan kode promo untuk pesanan ini.
                                    </p>
                                </div>
                                <button
                                    type="button"
                                    aria-label="Tutup dialog"
                                    onClick={() => setActiveDialog(null)}
                                    className="flex size-9 shrink-0 items-center justify-center rounded-lg text-[#8b7b6e] hover:bg-[#f7f3ef] hover:text-[#30251f]"
                                >
                                    <X size={18} />
                                </button>
                            </div>
                            <label htmlFor="promo-code" className="mb-2 block text-sm font-medium text-[#59483c]">
                                Kode promo
                            </label>
                            <input
                                id="promo-code"
                                type="text"
                                value={promoCode}
                                onChange={(event) => onPromoCodeChange(event.target.value.toUpperCase())}
                                placeholder="Contoh: HEMAT10"
                                autoComplete="off"
                                className="h-12 w-full rounded-xl border border-[#eae3dd] px-4 text-sm uppercase outline-none placeholder:normal-case placeholder:text-[#b5a396] focus:border-orange-400 focus:ring-4 focus:ring-orange-100"
                            />
                            <p className="mt-2 text-xs text-[#958579]">Coba kode demo HEMAT10 untuk diskon 10%.</p>
                            {promoError && (
                                <p role="alert" className="mt-2 text-sm text-red-600">
                                    {promoError}
                                </p>
                            )}
                            <button
                                type="button"
                                onClick={() => {
                                    if (onApplyPromo()) setActiveDialog(null);
                                }}
                                className="mt-5 h-12 w-full rounded-xl bg-orange-600 text-sm font-semibold text-white transition hover:bg-orange-700"
                            >
                                Terapkan promo
                            </button>
                        </section>
                    )}
                </div>
            )}
        </>
    );
}
