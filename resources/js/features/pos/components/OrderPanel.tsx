import { useEffect, useState } from 'react';
import { Banknote, Minus, Plus, QrCode, ShoppingBag, Trash2 } from 'lucide-react';

import { formatCurrency } from '../lib/currency';
import type { OrderItem, Product } from '../types';
import OrderDetails from './OrderDetails';
import { getOrderPromotionDiscount, getProductPromotionDiscount } from '../../promotions/promotion-storage';

interface OrderPanelProps {
    items: OrderItem[];
    showCustomerName: boolean;
    showTableSelection: boolean;
    showPromoCode: boolean;
    showTakeaway: boolean;
    tableCount: number;
    cashEnabled: boolean;
    qrisEnabled: boolean;
    onAdd: (product: Product) => void;
    onRemove: (product: Product) => void;
    onDelete: (product: Product) => void;
    onClear: () => void;
}

export default function OrderPanel({
    items,
    showCustomerName,
    showTableSelection,
    showPromoCode,
    showTakeaway,
    tableCount,
    cashEnabled,
    qrisEnabled,
    onAdd,
    onRemove,
    onDelete,
    onClear,
}: OrderPanelProps) {
    const [paymentMethod, setPaymentMethod] = useState<'cash' | 'qris'>(cashEnabled ? 'cash' : 'qris');
    const [cashReceived, setCashReceived] = useState('');
    const [paymentNotice, setPaymentNotice] = useState('');
    const [customerName, setCustomerName] = useState('');
    const [tableNumber, setTableNumber] = useState('');
    const [promoCode, setPromoCode] = useState('');
    const [promoApplied, setPromoApplied] = useState(false);
    const [promoError, setPromoError] = useState('');
    const itemCount = items.reduce((count, item) => count + item.quantity, 0);
    const subtotal = items.reduce((total, item) => total + item.product.price * item.quantity, 0);
    const productDiscount = items.reduce(
        (total, item) => total + getProductPromotionDiscount(item.product, item.quantity),
        0,
    );
    const orderDiscount = Math.max(promoApplied ? Math.round(subtotal * 0.1) : 0, getOrderPromotionDiscount(subtotal));
    const discount = productDiscount + orderDiscount;
    const total = subtotal - discount;
    const amountReceived = Number(cashReceived) || 0;
    const change = amountReceived - total;
    const canPay = items.length > 0 && (paymentMethod === 'qris' || amountReceived >= total);

    useEffect(() => {
        if (paymentMethod === 'cash' && !cashEnabled && qrisEnabled) setPaymentMethod('qris');
        if (paymentMethod === 'qris' && !qrisEnabled && cashEnabled) setPaymentMethod('cash');
    }, [cashEnabled, paymentMethod, qrisEnabled]);

    function applyPromo(): boolean {
        if (promoCode.trim().toUpperCase() === 'HEMAT10' && subtotal > 0) {
            setPromoApplied(true);
            setPromoError('');
            return true;
        }

        setPromoApplied(false);
        setPromoError(subtotal === 0 ? 'Tambahkan produk terlebih dahulu.' : 'Kode promo tidak valid.');
        return false;
    }

    function clearOrder() {
        onClear();
        setCustomerName('');
        setTableNumber('');
        setPromoCode('');
        setPromoApplied(false);
        setPromoError('');
        setCashReceived('');
        setPaymentMethod('cash');
        setPaymentNotice('');
    }

    function completePayment() {
        setPaymentNotice(`Pembayaran ${paymentMethod === 'cash' ? 'tunai' : 'QRIS'} berhasil (simulasi).`);
        setCashReceived('');
        setPromoApplied(false);
        setPromoCode('');
        setCustomerName('');
        setTableNumber('');
        onClear();
        window.setTimeout(() => setPaymentNotice(''), 3000);
    }

    return (
        <aside className="flex min-h-[420px] flex-col rounded-2xl border border-[#eee7e1] bg-white md:sticky md:top-0 md:h-screen md:min-h-[480px] md:rounded-none md:border-y-0 md:border-r-0 md:border-l">
            <div className="flex items-center justify-between px-5 py-4 sm:px-6 md:px-3 md:py-2.5 xl:px-6 xl:py-4">
                <div>
                    <h2 className="text-lg font-semibold tracking-tight text-[#30251f] md:text-base xl:text-lg">
                        Detail item
                    </h2>
                </div>
                <div>
                    {items.length > 0 && (
                        <button
                            type="button"
                            onClick={clearOrder}
                            className="inline-flex items-center gap-1 text-xs font-medium text-[#9b8d82] transition hover:text-red-600"
                        >
                            <Trash2 size={13} />
                            Kosongkan
                        </button>
                    )}
                </div>
            </div>

            <OrderDetails
                showCustomerName={showCustomerName}
                showTableSelection={showTableSelection}
                showPromoCode={showPromoCode}
                showTakeaway={showTakeaway}
                tableCount={tableCount}
                customerName={customerName}
                tableNumber={tableNumber}
                promoCode={promoCode}
                promoApplied={promoApplied}
                promoError={promoError}
                onCustomerNameChange={setCustomerName}
                onTableNumberChange={setTableNumber}
                onPromoCodeChange={(value) => {
                    setPromoCode(value);
                    setPromoApplied(false);
                    setPromoError('');
                }}
                onApplyPromo={applyPromo}
            />

            <div className="flex items-center justify-between px-5 py-2 sm:px-6 md:px-3 md:py-1.5 xl:px-5 xl:py-2">
                <p className="text-sm font-medium text-[#75665a] md:text-sm">Daftar pesanan</p>
                <div className="flex items-center gap-3">
                    <span className="rounded-full bg-[#f7f3ef] px-2.5 py-1 text-xs font-semibold text-[#75665a] md:px-2.5 md:py-1 md:text-xs xl:px-2.5 xl:py-1 xl:text-xs">
                        {itemCount} item
                    </span>
                    {/* {items.length > 0 && (
                        <button
                            type="button"
                            onClick={clearOrder}
                            className="inline-flex items-center gap-1 text-xs font-medium text-[#9b8d82] transition hover:text-red-600"
                        >
                            <Trash2 size={13} />
                            Kosongkan
                        </button>
                    )} */}
                </div>
            </div>

            <div className="min-h-32 flex-1 space-y-1 overflow-y-auto px-4 pb-4 sm:px-5 md:min-h-24 md:px-3 md:pb-2 xl:min-h-32 xl:px-5 xl:pb-4">
                {items.length === 0 ? (
                    <div className="flex h-full min-h-48 flex-col items-center justify-center px-6 text-center md:min-h-32 md:px-3 xl:min-h-48 xl:px-6">
                        <span className="flex size-14 items-center justify-center rounded-2xl bg-[#f8f4f0] text-[#b8a99d] md:size-10 md:rounded-xl xl:size-14 xl:rounded-2xl">
                            <ShoppingBag
                                size={23}
                                strokeWidth={1.6}
                                className="md:h-5 md:w-5 xl:h-[23px] xl:w-[23px]"
                            />
                        </span>
                        <p className="mt-4 text-sm font-semibold text-[#59483c] md:mt-3 md:text-sm xl:mt-4 xl:text-sm">
                            Pesanan masih kosong
                        </p>
                        <p className="mt-1 max-w-52 text-xs leading-5 text-[#9b8d82] md:text-xs md:leading-5 xl:text-xs xl:leading-5">
                            Pilih produk dari daftar untuk mulai membuat pesanan.
                        </p>
                    </div>
                ) : (
                    items.map(({ product, quantity }) => (
                        <div
                            key={product.id}
                            className="flex items-center gap-3 border-b border-[#f2ede9] py-4 last:border-b-0 md:gap-3 md:py-4 xl:gap-3 xl:py-4"
                        >
                            <img
                                src="https://placehold.co/150"
                                alt={product.name}
                                width={44}
                                height={44}
                                className="size-11 shrink-0 rounded-xl object-cover"
                            />
                            <div className="min-w-0 flex-1">
                                <div className="flex min-w-0 items-start justify-between gap-2">
                                    <div className="min-w-0">
                                        <p className="truncate text-sm font-semibold text-[#30251f] md:text-sm xl:text-sm">
                                            {product.name}
                                        </p>
                                        <p className="mt-1 text-xs text-[#958579] md:mt-1 md:text-xs xl:mt-1 xl:text-xs">
                                            {formatCurrency(product.price)}
                                        </p>
                                    </div>
                                    <p className="shrink-0 pt-0.5 text-xs font-semibold text-[#49372b] md:text-sm xl:text-xs">
                                        {formatCurrency(
                                            product.price * quantity - getProductPromotionDiscount(product, quantity),
                                        )}
                                    </p>
                                </div>
                                <div className="mt-2 flex w-full items-center justify-between gap-1.5 md:mt-2 md:gap-1.5">
                                    <div className="flex items-center gap-1.5 md:gap-1.5">
                                        <button
                                            type="button"
                                            aria-label={`Kurangi ${product.name}`}
                                            onClick={() => onRemove(product)}
                                            className="flex size-8 shrink-0 items-center justify-center rounded-lg border border-[#eee7e1] text-[#75665a] transition hover:border-orange-200 hover:text-orange-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-orange-200"
                                        >
                                            <Minus size={14} />
                                        </button>
                                        <span className="min-w-6 text-center text-sm font-semibold text-[#30251f]">
                                            {quantity}
                                        </span>
                                        <button
                                            type="button"
                                            aria-label={`Tambah ${product.name}`}
                                            disabled={quantity >= product.stock}
                                            onClick={() => onAdd(product)}
                                            className="flex size-8 shrink-0 items-center justify-center rounded-lg border border-[#eee7e1] text-[#75665a] transition hover:border-orange-200 hover:text-orange-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-orange-200 disabled:cursor-not-allowed disabled:opacity-40"
                                        >
                                            <Plus size={14} />
                                        </button>
                                    </div>
                                    <div>
                                        <button
                                            type="button"
                                            aria-label={`Hapus ${product.name} dari pesanan`}
                                            title={`Hapus ${product.name} dari pesanan`}
                                            onClick={() => onDelete(product)}
                                            className="ml-2 flex size-8 shrink-0 items-center justify-center rounded-lg text-[#a4978b] transition hover:bg-red-50 hover:text-red-600 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-200"
                                        >
                                            <Trash2 size={15} />
                                        </button>
                                    </div>
                                </div>
                            </div>
                        </div>
                    ))
                )}
            </div>

            <div className="space-y-4 border-t border-[#f0eae5] bg-[#fffdfb] p-4 sm:p-5 md:space-y-2.5 md:p-3 xl:space-y-4 xl:p-5">
                <div className="flex items-center justify-between text-sm text-[#8b7b6e] md:text-xs xl:text-sm">
                    <span>Subtotal</span>
                    <span className="font-medium text-[#49372b]">{formatCurrency(subtotal)}</span>
                </div>
                {productDiscount > 0 && (
                    <div className="flex items-center justify-between text-xs text-emerald-700 md:text-[10px] xl:text-xs">
                        <span>Diskon produk</span>
                        <span>-{formatCurrency(productDiscount)}</span>
                    </div>
                )}
                {orderDiscount > 0 && (
                    <div className="flex items-center justify-between text-xs text-emerald-700 md:text-[10px] xl:text-xs">
                        <span>{promoApplied ? 'Promo HEMAT10' : 'Promo transaksi'}</span>
                        <span>-{formatCurrency(orderDiscount)}</span>
                    </div>
                )}
                <div className="flex items-center justify-between border-t border-dashed border-[#e9dfd7] pt-3 md:pt-2 xl:pt-3">
                    <span className="text-sm font-semibold text-[#49372b] md:text-xs xl:text-sm">Total pesanan</span>
                    <span className="text-lg font-bold tracking-tight text-[#30251f] md:text-base xl:text-lg">
                        {formatCurrency(total)}
                    </span>
                </div>

                <div>
                    <p className="mb-2 text-xs font-semibold text-[#75665a] md:mb-1 md:text-[10px] xl:mb-2 xl:text-xs">
                        Metode pembayaran
                    </p>
                    <div className={`grid gap-2 ${cashEnabled && qrisEnabled ? 'grid-cols-2' : 'grid-cols-1'}`}>
                        {cashEnabled && (
                            <button
                                type="button"
                                aria-pressed={paymentMethod === 'cash'}
                                onClick={() => setPaymentMethod('cash')}
                                className={`flex h-10 items-center justify-center gap-2 rounded-xl border text-xs font-semibold transition md:h-8 md:rounded-lg md:text-[10px] xl:h-10 xl:rounded-xl xl:text-xs ${paymentMethod === 'cash' ? 'border-orange-300 bg-[#fff0e4] text-orange-800 ring-1 ring-orange-200' : 'border-[#eee7e1] bg-white text-[#75665a] hover:border-orange-200'}`}
                            >
                                <Banknote size={16} className="md:h-3.5 md:w-3.5 xl:h-4 xl:w-4" />
                                Tunai
                            </button>
                        )}
                        {qrisEnabled && (
                            <button
                                type="button"
                                aria-pressed={paymentMethod === 'qris'}
                                onClick={() => setPaymentMethod('qris')}
                                className={`flex h-10 items-center justify-center gap-2 rounded-xl border text-xs font-semibold transition md:h-8 md:rounded-lg md:text-[10px] xl:h-10 xl:rounded-xl xl:text-xs ${paymentMethod === 'qris' ? 'border-orange-300 bg-[#fff0e4] text-orange-800 ring-1 ring-orange-200' : 'border-[#eee7e1] bg-white text-[#75665a] hover:border-orange-200'}`}
                            >
                                <QrCode size={16} className="md:h-3.5 md:w-3.5 xl:h-4 xl:w-4" />
                                QRIS
                            </button>
                        )}
                    </div>
                </div>

                {paymentMethod === 'cash' ? (
                    <div>
                        <div className="mb-2 flex items-center justify-between gap-2">
                            <label
                                htmlFor="cash-received"
                                className="text-xs font-medium text-[#75665a] md:text-[10px] xl:text-xs"
                            >
                                Uang diterima
                            </label>
                            <button
                                type="button"
                                disabled={total === 0}
                                onClick={() => {
                                    setCashReceived(String(total));
                                    setPaymentNotice('');
                                }}
                                className="text-xs font-semibold text-orange-700 transition hover:text-orange-800 disabled:cursor-not-allowed disabled:opacity-40 md:text-[10px] xl:text-xs"
                            >
                                Uang pas
                            </button>
                        </div>
                        <div className="relative">
                            <span className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-xs font-medium text-[#958579]">
                                Rp
                            </span>
                            <input
                                id="cash-received"
                                type="text"
                                inputMode="numeric"
                                value={cashReceived}
                                onChange={(event) => {
                                    setCashReceived(event.target.value.replace(/\D/g, ''));
                                    setPaymentNotice('');
                                }}
                                placeholder="Masukkan nominal"
                                className="h-10 w-full rounded-xl border border-[#eae3dd] bg-white pl-9 pr-3 text-sm outline-none transition placeholder:text-[#b5a396] focus:border-orange-400 focus:ring-4 focus:ring-orange-100 md:h-8 md:rounded-lg md:text-xs xl:h-10 xl:rounded-xl xl:text-sm"
                            />
                        </div>
                        {total > 0 && cashReceived !== '' && (
                            <p
                                className={`mt-2 text-xs font-medium md:mt-1 md:text-[10px] xl:mt-2 xl:text-xs ${change < 0 ? 'text-red-600' : 'text-emerald-700'}`}
                            >
                                {change < 0
                                    ? `Kurang ${formatCurrency(Math.abs(change))}`
                                    : change === 0
                                      ? 'Uang pas'
                                      : `Kembalian ${formatCurrency(change)}`}
                            </p>
                        )}
                    </div>
                ) : (
                    <div className="flex items-center gap-3 rounded-xl border border-dashed border-orange-200 bg-[#fff8f1] p-3 md:gap-2 md:rounded-lg md:p-2 xl:gap-3 xl:rounded-xl xl:p-3">
                        <span className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-white text-orange-700 md:size-7 xl:size-9">
                            <QrCode size={19} />
                        </span>
                        <p className="text-xs leading-5 text-[#8b7463] md:text-[10px] md:leading-4 xl:text-xs xl:leading-5">
                            QRIS dipilih. Pembayaran ini masih berupa simulasi.
                        </p>
                    </div>
                )}

                {paymentNotice && (
                    <p role="status" className="text-xs font-medium text-emerald-700">
                        {paymentNotice}
                    </p>
                )}

                <button
                    type="button"
                    disabled={!canPay}
                    onClick={completePayment}
                    className="flex h-11 w-full items-center justify-center rounded-xl bg-orange-600 px-4 text-sm font-semibold text-white shadow-sm shadow-orange-600/20 transition hover:bg-orange-700 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-orange-200 disabled:cursor-not-allowed disabled:bg-[#e9e1da] disabled:text-[#a99a8e] disabled:shadow-none md:h-9 md:rounded-lg md:text-xs xl:h-11 xl:rounded-xl xl:text-sm"
                >
                    Bayar {total > 0 ? formatCurrency(total) : ''}
                </button>
            </div>
        </aside>
    );
}
