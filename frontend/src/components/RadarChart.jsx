/**
 * RadarChart.jsx — Chart.js radar chart comparing all stacks across criteria.
 * Each stack is a dataset; axes are evaluation criteria.
 */
import { useRef, useEffect } from 'react';
import { Chart, registerables } from 'chart.js';
Chart.register(...registerables);

export default function RadarChart({ rankedStacks, criteria, stackColors }) {
    const canvasRef = useRef(null);
    const chartRef = useRef(null);

    useEffect(() => {
        if (!canvasRef.current || !rankedStacks?.length || !criteria?.length) return;

        // Destroy old instance
        if (chartRef.current) chartRef.current.destroy();

        const labels = criteria.map((c) => c.name);

        const datasets = rankedStacks.map((stack, idx) => {
            const color = stackColors?.[stack.stackId] || `hsl(${(idx * 65) % 360}, 75%, 65%)`;
            const scores = criteria.map((c) => {
                const item = stack.breakdown?.find((b) => b.criterionId === c._id?.toString() || b.criterionId === c._id);
                return item?.rawScore ?? 0;
            });

            return {
                label: `${stack.rank}. ${stack.stackName}`,
                data: scores,
                backgroundColor: color + '22',
                borderColor: color,
                borderWidth: 2,
                pointBackgroundColor: color,
                pointBorderColor: color,
                pointRadius: 4,
                pointHoverRadius: 6,
            };
        });

        chartRef.current = new Chart(canvasRef.current, {
            type: 'radar',
            data: { labels, datasets },
            options: {
                responsive: true,
                maintainAspectRatio: true,
                plugins: {
                    legend: {
                        position: 'bottom',
                        labels: { color: '#94a3b8', font: { family: 'Inter', size: 12 }, padding: 16 },
                    },
                    tooltip: {
                        backgroundColor: 'rgba(15,15,26,0.95)',
                        borderColor: 'rgba(99,102,241,0.3)',
                        borderWidth: 1,
                        titleColor: '#e2e8f0',
                        bodyColor: '#94a3b8',
                        padding: 12,
                        callbacks: {
                            label: (ctx) => ` ${ctx.dataset.label}: ${ctx.raw}/10`,
                        },
                    },
                },
                scales: {
                    r: {
                        min: 0,
                        max: 10,
                        ticks: {
                            stepSize: 2,
                            color: '#475569',
                            backdropColor: 'transparent',
                            font: { size: 10 },
                        },
                        grid: { color: 'rgba(99,102,241,0.12)' },
                        angleLines: { color: 'rgba(99,102,241,0.1)' },
                        pointLabels: {
                            color: '#94a3b8',
                            font: { family: 'Inter', size: 11 },
                        },
                    },
                },
                animation: { duration: 600, easing: 'easeInOutQuart' },
            },
        });

        return () => { if (chartRef.current) chartRef.current.destroy(); };
    }, [rankedStacks, criteria, stackColors]);

    return (
        <div className="glass-card p-6">
            <h3 className="text-lg font-semibold text-slate-100 mb-1">🕸️ Radar Comparison</h3>
            <p className="text-xs text-slate-500 mb-5">Raw scores (0–10) per criterion for each stack</p>
            <div className="relative max-w-lg mx-auto">
                <canvas ref={canvasRef} id="radar-chart" />
            </div>
        </div>
    );
}
