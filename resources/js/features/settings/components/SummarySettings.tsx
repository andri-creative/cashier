import { BarChart3, UserRound, Wallet } from 'lucide-react';

export default function SummarySettings() {
    return (
        <div>
            <div className="mb-5">
                <h2 className="text-xl font-semibold">Ringkasan saya</h2>
                <p className="mt-1 text-sm text-[#8b7b6e]">Penjualan yang tercatat atas akun Andrianto hari ini.</p>
            </div>
            <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
                <SummaryCard label="Pendapatan hari ini" value="Rp1.250.000" icon={Wallet} />
                <SummaryCard label="Transaksi hari ini" value="32 transaksi" icon={BarChart3} />
                <SummaryCard label="Rata-rata transaksi" value="Rp39.063" icon={UserRound} />
            </div>
            <div className="mt-5 rounded-2xl border border-[#eee7e1] bg-white p-5 sm:p-6">
                <h3 className="font-semibold">Aktivitas penjualan</h3>
                <p className="mt-1 text-sm text-[#958579]">Ringkasan ini menggunakan data contoh.</p>
                <div className="mt-6 flex h-40 items-end gap-3 border-b border-[#f0eae5] px-2">
                    {[38, 58, 45, 78, 62, 92, 70].map((height, index) => (
                        <div key={index} className="flex h-full flex-1 flex-col justify-end gap-2">
                            <div
                                className="rounded-t-lg bg-orange-300 transition hover:bg-orange-500"
                                style={{ height: `${height}%` }}
                            />
                            <span className="pb-2 text-center text-[10px] text-[#958579]">
                                {['09', '10', '11', '12', '13', '14', '15'][index]}
                            </span>
                        </div>
                    ))}
                </div>
            </div>
        </div>
    );
}

function SummaryCard({ label, value, icon: Icon }: { label: string; value: string; icon: typeof Wallet }) {
    return (
        <div className="rounded-2xl border border-[#eee7e1] bg-white p-4 sm:p-5">
            <span className="flex size-10 items-center justify-center rounded-xl bg-[#fff0e4] text-orange-700">
                <Icon size={18} />
            </span>
            <p className="mt-4 text-sm text-[#8b7b6e]">{label}</p>
            <p className="mt-1 text-xl font-bold tracking-tight">{value}</p>
        </div>
    );
}
