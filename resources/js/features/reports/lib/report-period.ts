import type { DailyReportSummary, ReportDateRange } from '../types';

export function toLocalDate(value: Date) {
    return `${value.getFullYear()}-${String(value.getMonth() + 1).padStart(2, '0')}-${String(value.getDate()).padStart(2, '0')}`;
}

export function currentDateValue() {
    return toLocalDate(new Date());
}

export function getWeekRange(date: string): ReportDateRange {
    const selected = new Date(`${date}T12:00:00`);
    const monday = new Date(selected);
    monday.setDate(selected.getDate() - ((selected.getDay() + 6) % 7));
    const sunday = new Date(monday);
    sunday.setDate(monday.getDate() + 6);
    return { start: toLocalDate(monday), end: toLocalDate(sunday) };
}

export function createSampleReport(date: string): DailyReportSummary {
    const day = Number(date.slice(-2));
    const revenue = day % 7 === 0 ? 0 : 180_000 + ((day * 87_123) % 820_000);
    const transactions = revenue === 0 ? 0 : 3 + ((day * 7) % 18);
    return { day, revenue, transactions, productsSold: transactions * (1 + (day % 2)) };
}
