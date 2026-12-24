import { useEffect, useRef } from 'react';

import { formatCurrency } from '@/features/pos/lib/currency';

export default function WeeklyBarChart({
    weeklySales,
    maxWeeklyRevenue,
}: {
    weeklySales: { label: string; revenue: number; previousRevenue: number }[];
    maxWeeklyRevenue: number;
}) {
    const canvasRef = useRef<HTMLCanvasElement>(null);

    useEffect(() => {
        const canvas = canvasRef.current;
        const context = canvas?.getContext('2d');
        if (!canvas || !context) return;

        const draw = () => {
            const bounds = canvas.getBoundingClientRect();
            if (!bounds.width || !bounds.height) return;
            const pixelRatio = window.devicePixelRatio || 1;
            canvas.width = bounds.width * pixelRatio;
            canvas.height = bounds.height * pixelRatio;
            context.setTransform(pixelRatio, 0, 0, pixelRatio, 0, 0);
            context.clearRect(0, 0, bounds.width, bounds.height);

            const left = 66;
            const right = 8;
            const top = 18;
            const bottom = 32;
            const plotHeight = bounds.height - top - bottom;
            const plotWidth = bounds.width - left - right;
            context.font = '11px ui-sans-serif, system-ui';
            context.textAlign = 'right';
            context.textBaseline = 'middle';

            for (let index = 0; index <= 4; index += 1) {
                const y = top + (plotHeight / 4) * index;
                context.strokeStyle = '#f0eae5';
                context.beginPath();
                context.moveTo(left, y);
                context.lineTo(bounds.width - right, y);
                context.stroke();
                context.fillStyle = '#958579';
                context.textAlign = 'right';
                context.textBaseline = 'middle';
                context.fillText(`Rp ${formatCompactNumber(maxWeeklyRevenue * (1 - index / 4))}`, left - 9, y);
            }

            const slot = plotWidth / weeklySales.length;
            const barWidth = Math.min(30, slot * 0.32);
            weeklySales.forEach((week, index) => {
                const groupCenter = left + slot * index + slot / 2;
                [
                    { value: week.revenue, color: '#f97316', offset: -barWidth / 2 - 2 },
                    { value: week.previousRevenue, color: '#d6c8bc', offset: barWidth / 2 + 2 },
                ].forEach((bar) => {
                    const height = (bar.value / maxWeeklyRevenue) * (plotHeight - 4);
                    const x = groupCenter + bar.offset - barWidth / 2;
                    const y = top + plotHeight - height;
                    context.fillStyle = bar.color;
                    context.beginPath();
                    context.roundRect(x, y, barWidth, Math.max(height, 2), [6, 6, 0, 0]);
                    context.fill();
                });
                context.fillStyle = '#75665a';
                context.textAlign = 'center';
                context.textBaseline = 'top';
                context.fillText(`M${index + 1}`, groupCenter, bounds.height - 22);
            });
        };

        draw();
        const observer = new ResizeObserver(draw);
        observer.observe(canvas);
        return () => observer.disconnect();
    }, [weeklySales, maxWeeklyRevenue]);

    return (
        <div
            className="mt-5 h-56 w-full"
            role="img"
            aria-label={`Perbandingan pendapatan mingguan: ${weeklySales.map((week) => `${week.label}, bulan terpilih ${formatCurrency(week.revenue)}, bulan sebelumnya ${formatCurrency(week.previousRevenue)}`).join('; ')}`}
        >
            <canvas ref={canvasRef} className="size-full" />
        </div>
    );
}

function formatCompactNumber(value: number) {
    return new Intl.NumberFormat('id-ID', { notation: 'compact', maximumFractionDigits: 1 }).format(value);
}
