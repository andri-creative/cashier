import { useEffect, useRef } from 'react';

export default function RevenuePieChart({
    values,
    colors,
    label,
}: {
    values: number[];
    colors: string[];
    label: string;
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
            const total = values.reduce((sum, value) => sum + value, 0);
            let startAngle = -Math.PI / 2;
            const centerX = bounds.width / 2;
            const centerY = bounds.height / 2;
            const radius = Math.min(bounds.width, bounds.height) / 2 - 4;

            values.forEach((value, index) => {
                const endAngle = startAngle + (total ? (value / total) * Math.PI * 2 : Math.PI);
                context.beginPath();
                context.moveTo(centerX, centerY);
                context.arc(centerX, centerY, radius, startAngle, endAngle);
                context.closePath();
                context.fillStyle = colors[index % colors.length];
                context.fill();
                context.strokeStyle = '#fff';
                context.lineWidth = 3;
                context.stroke();
                startAngle = endAngle;
            });
        };

        draw();
        const observer = new ResizeObserver(draw);
        observer.observe(canvas);
        return () => observer.disconnect();
    }, [values, colors]);

    return <canvas ref={canvasRef} role="img" aria-label={label} className="size-40 shrink-0" />;
}
