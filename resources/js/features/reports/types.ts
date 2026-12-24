export type ReportPeriod = 'daily' | 'weekly' | 'monthly';

export interface ReportDateRange {
    start: string;
    end: string;
}

export interface DailyReportSummary {
    day: number;
    revenue: number;
    transactions: number;
    productsSold: number;
}
