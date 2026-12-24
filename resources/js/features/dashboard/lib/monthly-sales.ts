export interface DailySales {
    date: number;
    revenue: number;
    transactions: number;
    products: number;
}

export function currentMonthValue() {
    const now = new Date();
    return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}`;
}

export function previousMonthValue(month: string) {
    const [year, monthNumber] = month.split('-').map(Number);
    const previous = new Date(year, monthNumber - 2, 1);
    return `${previous.getFullYear()}-${String(previous.getMonth() + 1).padStart(2, '0')}`;
}

export function createMonthlySales(month: string): DailySales[] {
    const [year, monthNumber] = month.split('-').map(Number);
    const daysInMonth = new Date(year, monthNumber, 0).getDate();
    const monthSeed = year + monthNumber;

    return Array.from({ length: daysInMonth }, (_, index) => {
        const date = index + 1;
        const transactions = (date + monthSeed) % 7 === 0 ? 0 : 4 + ((date * 3 + monthSeed) % 15);
        const revenue = transactions * (35_000 + ((date * 8_127) % 27_000));
        return { date, revenue, transactions, products: transactions * (1 + (date % 2)) };
    });
}
