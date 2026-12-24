export interface StaffReportOrder {
    number: string;
    time: string;
    items: string;
    total: number;
}

export const staffReports = [
    {
        id: 'jane-smith',
        name: 'Jane Smith',
        role: 'Kasir',
        share: 0.4,
        orders: [
            { number: 'TRX-001', time: '09.15', items: 'Kopi Susu Gula Aren × 2, Croissant Butter × 1', total: 86_000 },
            { number: 'TRX-002', time: '10.42', items: 'Cappuccino × 1, Roti Bakar Cokelat × 1', total: 58_000 },
        ],
    },
    {
        id: 'cashier-2',
        name: 'Nama belum tersedia',
        role: 'Kasir 2',
        share: 0.35,
        orders: [
            { number: 'TRX-003', time: '11.08', items: 'Americano × 2, Air Mineral × 1', total: 54_000 },
            { number: 'TRX-004', time: '13.26', items: 'Matcha Latte × 1, Croissant Butter × 2', total: 92_000 },
        ],
    },
    // {
    //     id: 'john-doe',
    //     name: 'John Doe',
    //     role: 'Admin',
    //     share: 0.25,
    //     orders: [
    //         { number: 'TRX-005', time: '14.10', items: 'Teh Lemon × 2, Roti Bakar Cokelat × 1', total: 52_000 },
    //         { number: 'TRX-006', time: '15.35', items: 'Kopi Susu Gula Aren × 1, Cappuccino × 1', total: 66_000 },
    //     ],
    // },
    //   {
    //     id: 'john-men',
    //     name: 'John Men',
    //     role: 'kasir',
    //     share: 0.25,
    //     orders: [
    //         { number: 'TRX-005', time: '14.10', items: 'Teh Lemon × 2, Roti Bakar Cokelat × 1', total: 52_000 },
    //         { number: 'TRX-006', time: '15.35', items: 'Kopi Susu Gula Aren × 1, Cappuccino × 1', total: 66_000 },
    //     ],
    // },
] satisfies { id: string; name: string; role: string; share: number; orders: StaffReportOrder[] }[];
