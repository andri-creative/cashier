import { useEffect, useMemo, useState } from 'react';
import { CalendarDays, ChevronLeft, ChevronRight } from 'lucide-react';

import { toLocalDate } from '../lib/report-period';
import type { ReportDateRange, ReportPeriod } from '../types';

const periods: { id: ReportPeriod; label: string }[] = [
    { id: 'daily', label: 'Harian' },
    { id: 'weekly', label: 'Mingguan' },
    { id: 'monthly', label: 'Bulanan' },
];

type ReportCalendarProps = {
    period: ReportPeriod;
    date: string;
    weekRange: ReportDateRange;
    dateLabel: string;
    onPeriodChange: (period: ReportPeriod) => void;
    onDateChange: (date: string) => void;
    onWeekRangeChange: (range: ReportDateRange) => void;
};

export default function ReportCalendar({
    period,
    date,
    weekRange,
    dateLabel,
    onPeriodChange,
    onDateChange,
    onWeekRangeChange,
}: ReportCalendarProps) {
    const [calendarMonth, setCalendarMonth] = useState(() => {
        const selected = new Date(`${date}T12:00:00`);
        return new Date(selected.getFullYear(), selected.getMonth(), 1);
    });
    const [rangeStartSelection, setRangeStartSelection] = useState<string | null>(null);

    useEffect(() => {
        const selectedDate = period === 'weekly' ? weekRange.start : date;
        const selected = new Date(`${selectedDate}T12:00:00`);
        setCalendarMonth(new Date(selected.getFullYear(), selected.getMonth(), 1));
    }, [date, period, weekRange.start]);

    const calendarDays = useMemo(() => {
        const firstOfMonth = new Date(calendarMonth.getFullYear(), calendarMonth.getMonth(), 1);
        const firstCell = new Date(firstOfMonth);
        firstCell.setDate(firstOfMonth.getDate() - ((firstOfMonth.getDay() + 6) % 7));
        return Array.from({ length: 42 }, (_, index) => {
            const day = new Date(firstCell);
            day.setDate(firstCell.getDate() + index);
            return day;
        });
    }, [calendarMonth]);

    function moveMonth(offset: number) {
        const nextMonth = new Date(calendarMonth.getFullYear(), calendarMonth.getMonth() + offset, 1);
        setCalendarMonth(nextMonth);
        if (period === 'monthly') onDateChange(toLocalDate(nextMonth));
    }

    function selectDay(day: Date) {
        const selectedDate = toLocalDate(day);
        setCalendarMonth(new Date(day.getFullYear(), day.getMonth(), 1));
        if (period === 'daily') {
            onDateChange(selectedDate);
            return;
        }
        if (period === 'monthly') {
            onDateChange(`${selectedDate.slice(0, 7)}-01`);
            return;
        }
        if (!rangeStartSelection) {
            setRangeStartSelection(selectedDate);
            onWeekRangeChange({ start: selectedDate, end: selectedDate });
            return;
        }
        onWeekRangeChange(
            rangeStartSelection <= selectedDate
                ? { start: rangeStartSelection, end: selectedDate }
                : { start: selectedDate, end: rangeStartSelection },
        );
        setRangeStartSelection(null);
    }

    function changePeriod(nextPeriod: ReportPeriod) {
        setRangeStartSelection(null);
        onPeriodChange(nextPeriod);
    }

    return (
        <aside className="rounded-2xl border border-[#eee7e1] bg-white p-4 text-[#30251f] shadow-sm lg:sticky lg:top-5">
            <div className="mb-4 flex items-center gap-3">
                <span className="flex size-10 items-center justify-center rounded-xl bg-[#fff0e4] text-orange-700">
                    <CalendarDays size={19} />
                </span>
                <div>
                    <h2 className="font-semibold">Kalender laporan</h2>
                    <p className="mt-0.5 text-xs text-[#958579]">Pilih periode dan tanggal</p>
                </div>
            </div>

            <div className="mb-4 grid grid-cols-3 gap-1 rounded-xl bg-[#f7f3ef] p-1">
                {periods.map((option) => (
                    <button
                        key={option.id}
                        type="button"
                        onClick={() => changePeriod(option.id)}
                        aria-pressed={period === option.id}
                        className={`h-9 rounded-lg px-2 text-xs font-semibold transition ${period === option.id ? 'bg-white text-orange-800 shadow-sm' : 'text-[#75665a] hover:bg-white hover:text-orange-700'}`}
                    >
                        {option.label}
                    </button>
                ))}
            </div>

            <div className="mb-3 rounded-xl border border-[#f0e6dc] bg-[#fffaf6] px-3 py-2.5">
                <p className="text-[11px] font-medium text-[#958579]">
                    {period === 'weekly'
                        ? rangeStartSelection
                            ? 'Pilih tanggal akhir'
                            : 'Rentang minggu terpilih'
                        : period === 'monthly'
                          ? 'Bulan terpilih'
                          : 'Tanggal terpilih'}
                </p>
                <p className="mt-1 text-sm font-semibold">
                    {rangeStartSelection
                        ? `${new Intl.DateTimeFormat('id-ID', { dateStyle: 'medium' }).format(new Date(`${rangeStartSelection}T12:00:00`))} – pilih tanggal akhir`
                        : dateLabel}
                </p>
            </div>

            <div className="mx-auto mb-1 flex w-full max-w-[360px] items-center justify-between">
                <button
                    type="button"
                    onClick={() => moveMonth(-1)}
                    aria-label="Bulan sebelumnya"
                    className="flex size-9 items-center justify-center rounded-xl text-[#75665a] transition hover:bg-[#f7f3ef] hover:text-orange-700"
                >
                    <ChevronLeft size={18} />
                </button>
                <p className="text-sm font-semibold capitalize">
                    {new Intl.DateTimeFormat('id-ID', { month: 'long', year: 'numeric' }).format(calendarMonth)}
                </p>
                <button
                    type="button"
                    onClick={() => moveMonth(1)}
                    aria-label="Bulan berikutnya"
                    className="flex size-9 items-center justify-center rounded-xl text-[#75665a] transition hover:bg-[#f7f3ef] hover:text-orange-700"
                >
                    <ChevronRight size={18} />
                </button>
            </div>

            <div className="mx-auto grid w-full max-w-[360px] grid-cols-7 text-center text-[11px] font-semibold text-[#958579]">
                {['Sen', 'Sel', 'Rab', 'Kam', 'Jum', 'Sab', 'Min'].map((day) => (
                    <span key={day} className="py-2">
                        {day}
                    </span>
                ))}
            </div>
            <div className="mx-auto grid w-full max-w-[360px] grid-cols-7">
                {calendarDays.map((day) => {
                    const value = toLocalDate(day);
                    const inRange = period === 'weekly' && value >= weekRange.start && value <= weekRange.end;
                    const isStart = period === 'weekly' && value === weekRange.start;
                    const isEnd = period === 'weekly' && value === weekRange.end;
                    const isDailySelected = period === 'daily' && value === date;
                    const isMonthSelected = period === 'monthly' && day.getMonth() === calendarMonth.getMonth();
                    const isCurrentMonth = day.getMonth() === calendarMonth.getMonth();
                    const rangeEdgeClass =
                        isStart && isEnd
                            ? 'rounded-lg bg-orange-600 font-bold text-white'
                            : isStart
                              ? 'rounded-l-lg bg-orange-600 font-bold text-white'
                              : isEnd
                                ? 'rounded-r-lg bg-orange-600 font-bold text-white'
                                : '';
                    const selectedClass =
                        rangeEdgeClass ||
                        (isDailySelected
                            ? 'rounded-lg bg-orange-600 font-bold text-white'
                            : inRange
                              ? 'bg-[#fff0e4] font-semibold text-orange-900'
                              : isMonthSelected
                                ? 'rounded-lg bg-[#fff3e9] text-orange-900'
                                : `rounded-lg ${isCurrentMonth ? 'text-[#59483c]' : 'text-[#c8beb6]'} hover:bg-[#f7f3ef]`);

                    return (
                        <button
                            key={value}
                            type="button"
                            onClick={() => selectDay(day)}
                            aria-label={new Intl.DateTimeFormat('id-ID', { dateStyle: 'full' }).format(day)}
                            aria-pressed={inRange || isDailySelected || isMonthSelected}
                            className={`flex h-9 w-full items-center justify-center text-xs transition ${selectedClass}`}
                        >
                            {day.getDate()}
                        </button>
                    );
                })}
            </div>

            <p className="mt-3 border-t border-[#f0eae5] pt-3 text-xs leading-5 text-[#8b7b6e]">
                {period === 'weekly'
                    ? rangeStartSelection
                        ? 'Klik tanggal akhir untuk menyelesaikan blok rentang.'
                        : 'Klik tanggal awal, lalu tanggal akhir. Tanggal di antaranya akan diblok.'
                    : period === 'monthly'
                      ? 'Gunakan panah untuk memilih bulan laporan.'
                      : 'Klik tanggal untuk melihat laporan harian.'}
            </p>
        </aside>
    );
}
