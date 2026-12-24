import { useState } from 'react';
import { Form, Link } from '@inertiajs/react';
import {
    ArrowRight,
    Eye,
    EyeOff,
    LockKeyhole,
    Mail,
    ReceiptText,
    ShoppingBag,
    Sparkles,
    TrendingUp,
} from 'lucide-react';
import { motion } from 'framer-motion';

type LoginData = {
    email: string;
    password: string;
};

interface LoginFormProps {
    laravelVersion: string;
}

export default function LoginForm({ laravelVersion }: LoginFormProps) {
    const [isPasswordVisible, setIsPasswordVisible] = useState(false);

    return (
        <main className="min-h-screen bg-[#fffaf5] px-3 py-4 text-[#2b211b] sm:px-4 sm:py-5 md:px-6 md:py-7 lg:px-10 lg:py-10">
            <div className="mx-auto grid min-h-[calc(100vh-2rem)] max-w-6xl overflow-hidden rounded-2xl border border-orange-100/80 bg-white shadow-[0_24px_80px_-32px_rgba(124,45,18,0.24)] sm:rounded-3xl md:max-w-md md:rounded-2xl lg:min-h-[calc(100vh-5rem)] lg:max-w-6xl lg:rounded-[2rem] lg:grid-cols-[1.08fr_0.92fr]">
                <section className="relative isolate hidden min-h-[300px] flex-col overflow-hidden bg-[#fff1e5] p-7 sm:p-10 lg:flex lg:min-h-full lg:p-12">
                    <div className="absolute -right-24 -top-24 -z-10 h-80 w-80 rounded-full bg-orange-300/25 blur-3xl" />
                    <div className="absolute -bottom-32 -left-24 -z-10 h-80 w-80 rounded-full bg-amber-200/40 blur-3xl" />

                    <Link href="/" className="inline-flex w-fit items-center gap-3" aria-label="Kasir home">
                        <span className="flex size-11 items-center justify-center rounded-2xl bg-orange-500 text-white shadow-lg shadow-orange-500/25">
                            <ReceiptText size={22} strokeWidth={2.2} />
                        </span>
                        <span className="text-xl font-bold tracking-tight">
                            kasir<span className="text-orange-600">.</span>
                        </span>
                    </Link>

                    <div className="mt-10 max-w-lg sm:mt-14 lg:mt-16">
                        <div className="mb-5 inline-flex items-center gap-2 rounded-full border border-orange-200 bg-white/70 px-3 py-1.5 text-xs font-semibold uppercase tracking-[0.12em] text-orange-800">
                            <Sparkles size={14} />
                            Sistem kasir modern
                        </div>
                        <h1 className="max-w-md text-4xl font-semibold leading-[1.08] tracking-tight text-[#38251a] sm:text-5xl">
                            Jualan lancar,
                            <span className="mt-1 block text-orange-600">usaha makin besar.</span>
                        </h1>
                        <p className="mt-5 max-w-md text-sm leading-6 text-[#785e4d] sm:text-base sm:leading-7">
                            Kelola transaksi, pantau penjualan, dan jaga operasional tokomu tetap rapi dari satu tempat.
                        </p>
                    </div>

                    <motion.div
                        initial={{ opacity: 0, y: 16 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: 0.15, duration: 0.45 }}
                        className="mt-9 max-w-md rounded-3xl border border-white/80 bg-white/85 p-5 shadow-[0_18px_50px_-28px_rgba(124,45,18,0.4)] backdrop-blur sm:mt-12 sm:p-6"
                    >
                        <div className="flex items-center justify-between gap-4">
                            <div>
                                <p className="text-xs font-medium text-[#917968]">Ringkasan penjualan</p>
                                <p className="mt-1 text-lg font-semibold text-[#38251a]">Hari ini</p>
                            </div>
                            <span className="flex size-10 items-center justify-center rounded-2xl bg-orange-100 text-orange-700">
                                <TrendingUp size={19} />
                            </span>
                        </div>

                        <div className="mt-5 flex items-end justify-between gap-4">
                            <div>
                                <p className="text-3xl font-bold tracking-tight text-[#38251a]">Rp 2.450.000</p>
                                <p className="mt-1.5 flex items-center gap-1.5 text-xs font-medium text-emerald-700">
                                    <TrendingUp size={14} />
                                    Penjualan tercatat dengan rapi
                                </p>
                            </div>
                            <div className="hidden h-14 items-end gap-1.5 sm:flex" aria-hidden="true">
                                {[22, 34, 27, 42, 32, 49, 38, 56].map((height, index) => (
                                    <span
                                        key={index}
                                        className={`w-2.5 rounded-full ${index === 7 ? 'bg-orange-500' : 'bg-orange-200'}`}
                                        style={{ height: `${height}px` }}
                                    />
                                ))}
                            </div>
                        </div>

                        <div className="mt-5 flex items-center gap-3 border-t border-orange-100 pt-4">
                            <span className="flex size-9 items-center justify-center rounded-xl bg-[#fff4e9] text-orange-700">
                                <ShoppingBag size={17} />
                            </span>
                            <div className="min-w-0 flex-1">
                                <p className="text-xs font-semibold text-[#493529]">Transaksi lebih praktis</p>
                                <p className="mt-0.5 text-xs text-[#917968]">Kasir dan stok dalam satu alur</p>
                            </div>
                            <span className="rounded-full bg-emerald-50 px-2.5 py-1 text-[11px] font-semibold text-emerald-700">
                                Siap
                            </span>
                        </div>
                    </motion.div>

                    <p className="mt-auto hidden pt-8 text-xs text-[#9a7d69] lg:block">
                        Sederhana untuk mulai, siap untuk berkembang.
                    </p>
                </section>

                <section className="flex items-center justify-center px-5 py-7 sm:px-7 sm:py-9 md:px-6 md:py-7 lg:px-14 lg:py-12">
                    <motion.div
                        initial={{ opacity: 0, y: 12 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.4 }}
                        className="w-full max-w-sm"
                    >
                        <div className="mb-6 md:mb-5 lg:mb-10">
                            <p className="text-sm font-semibold text-orange-600 md:text-xs lg:text-sm">
                                Selamat datang kembali
                            </p>
                            <h2 className="mt-2 text-2xl font-semibold tracking-tight text-[#2b211b] md:text-xl lg:text-3xl">
                                Masuk ke akunmu
                            </h2>
                            <p className="mt-2 text-[13px] leading-5 text-[#8a786b] md:text-xs lg:text-sm lg:leading-6">
                                Lanjutkan mengelola tokomu hari ini.
                            </p>
                        </div>

                        <Form<LoginData> action="/login" method="post" className="space-y-4 md:space-y-3 lg:space-y-5">
                            {({ errors, processing }) => (
                                <>
                                    <div>
                                        <label
                                            htmlFor="email"
                                            className="mb-2 block text-sm font-medium text-[#493529] md:mb-1.5 md:text-xs lg:text-sm"
                                        >
                                            Email
                                        </label>
                                        <div className="relative">
                                            <Mail
                                                size={18}
                                                className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-[#ad9583]"
                                            />
                                            <input
                                                id="email"
                                                name="email"
                                                type="email"
                                                autoComplete="email"
                                                placeholder="nama@toko.com"
                                                required
                                                className="h-11 w-full rounded-xl border border-[#eadfd6] bg-[#fffdfb] pl-11 pr-4 text-sm text-[#38251a] outline-none transition placeholder:text-[#b5a396] hover:border-orange-200 focus:border-orange-400 focus:ring-4 focus:ring-orange-100 md:h-10 md:pl-10 md:text-xs lg:h-12 lg:pl-11 lg:text-sm"
                                            />
                                        </div>
                                        {errors.email && <p className="mt-2 text-xs text-red-600">{errors.email}</p>}
                                    </div>

                                    <div>
                                        <div className="mb-2 flex items-center justify-between gap-3 md:mb-1.5">
                                            <label
                                                htmlFor="password"
                                                className="text-sm font-medium text-[#493529] md:text-xs lg:text-sm"
                                            >
                                                Kata sandi
                                            </label>
                                            <span className="text-xs text-[#9a887b] md:text-[10px]">
                                                Lupa kata sandi? Hubungi admin.
                                            </span>
                                        </div>
                                        <div className="relative">
                                            <LockKeyhole
                                                size={18}
                                                className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-[#ad9583] md:left-3 md:h-4 md:w-4 lg:left-3.5 lg:h-[18px] lg:w-[18px]"
                                            />
                                            <input
                                                id="password"
                                                name="password"
                                                type={isPasswordVisible ? 'text' : 'password'}
                                                autoComplete="current-password"
                                                placeholder="Masukkan kata sandi"
                                                required
                                                className="h-11 w-full rounded-xl border border-[#eadfd6] bg-[#fffdfb] pl-11 pr-12 text-sm text-[#38251a] outline-none transition placeholder:text-[#b5a396] hover:border-orange-200 focus:border-orange-400 focus:ring-4 focus:ring-orange-100 md:h-10 md:pl-10 md:pr-10 md:text-xs lg:h-12 lg:pl-11 lg:pr-12 lg:text-sm"
                                            />
                                            <button
                                                type="button"
                                                aria-label={
                                                    isPasswordVisible
                                                        ? 'Sembunyikan kata sandi'
                                                        : 'Tampilkan kata sandi'
                                                }
                                                aria-pressed={isPasswordVisible}
                                                className="absolute right-3 top-1/2 -translate-y-1/2 rounded-md p-1 text-[#9a8372] transition hover:text-orange-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-orange-400 md:right-2 md:[&_svg]:h-4 md:[&_svg]:w-4 lg:right-3 lg:[&_svg]:h-[18px] lg:[&_svg]:w-[18px]"
                                                onClick={() => setIsPasswordVisible((visible) => !visible)}
                                            >
                                                {isPasswordVisible ? <EyeOff size={18} /> : <Eye size={18} />}
                                            </button>
                                        </div>
                                        {errors.password && (
                                            <p className="mt-2 text-xs text-red-600">{errors.password}</p>
                                        )}
                                    </div>

                                    <button
                                        type="submit"
                                        disabled={processing}
                                        className="group flex h-11 w-full items-center justify-center gap-2 rounded-xl bg-orange-600 px-4 text-sm font-semibold text-white shadow-lg shadow-orange-600/20 transition hover:bg-orange-700 hover:shadow-orange-700/25 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-orange-200 active:translate-y-px disabled:cursor-not-allowed disabled:opacity-60 md:h-10 md:text-xs lg:h-12 lg:text-sm"
                                    >
                                        {processing ? 'Memproses...' : 'Masuk'}
                                        {!processing && (
                                            <ArrowRight
                                                size={17}
                                                className="transition-transform group-hover:translate-x-0.5"
                                            />
                                        )}
                                    </button>
                                </>
                            )}
                        </Form>

                        <p className="mt-6 text-center text-xs leading-5 text-[#9a887b] md:mt-4 md:text-[11px] lg:mt-8 lg:text-xs">
                            Dengan masuk, kamu dapat mengelola transaksi dan operasional tokomu.
                        </p>
                        <p className="mt-5 text-center text-[11px] text-[#ad9583] md:mt-3 md:text-[10px] lg:mt-5 lg:text-[11px]">
                            Didukung Laravel Rust v{laravelVersion}
                        </p>
                    </motion.div>
                </section>
            </div>
        </main>
    );
}
