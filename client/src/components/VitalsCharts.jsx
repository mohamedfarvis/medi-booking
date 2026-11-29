import {
    Chart as ChartJS,
    CategoryScale,
    LinearScale,
    PointElement,
    LineElement,
    Title,
    Tooltip,
    Legend,
    Filler
} from 'chart.js';
import { Line } from 'react-chartjs-2';

ChartJS.register(
    CategoryScale,
    LinearScale,
    PointElement,
    LineElement,
    Title,
    Tooltip,
    Legend,
    Filler
);

const chartOptions = {
    responsive: true,
    plugins: {
        legend: { position: 'top', labels: { font: { weight: '600' } } },
        tooltip: {
            backgroundColor: '#1e293b',
            padding: 12,
            titleFont: { size: 13 },
            bodyFont: { size: 13 },
            cornerRadius: 8
        }
    },
    scales: {
        y: { grid: { color: 'rgba(0,0,0,0.05)' } },
        x: { grid: { display: false } }
    }
};

const VitalsCharts = ({ vitals }) => {
    const getChartData = (type, label, color) => {
        const filtered = vitals
            .filter(v => v.type === type)
            .sort((a, b) => new Date(a.date) - new Date(b.date))
            .slice(-10);

        return {
            labels: filtered.map(v => new Date(v.date).toLocaleDateString()),
            datasets: [
                {
                    label: label,
                    data: filtered.map(v => {
                        if (type === 'Blood Pressure') {
                            return parseInt(v.value.split('/')[0]);
                        }
                        return parseFloat(v.value);
                    }),
                    borderColor: color,
                    backgroundColor: color + '22',
                    fill: true,
                    tension: 0.4,
                    pointBackgroundColor: color,
                    pointBorderColor: '#fff',
                    pointBorderWidth: 2,
                    pointRadius: 4,
                }
            ]
        };
    };

    return (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
            <div className="grid-2">
                <div className="card shadow-sm" style={{ padding: 20 }}>
                    <div className="chart-header" style={{ marginBottom: 15 }}>
                        <h3 style={{ fontSize: '0.9rem', color: 'var(--info)' }}>Heart Rate History</h3>
                    </div>
                    <Line data={getChartData('Heart Rate', 'Pulse (bpm)', '#0ea5e9')} options={chartOptions} />
                </div>
                <div className="card shadow-sm" style={{ padding: 20 }}>
                    <div className="chart-header" style={{ marginBottom: 15 }}>
                        <h3 style={{ fontSize: '0.9rem', color: 'var(--danger)' }}>Weight Progress</h3>
                    </div>
                    <Line data={getChartData('Weight', 'Weight (kg)', '#ef4444')} options={chartOptions} />
                </div>
            </div>
            <div className="grid-2">
                <div className="card shadow-sm" style={{ padding: 20 }}>
                    <div className="chart-header" style={{ marginBottom: 15 }}>
                        <h3 style={{ fontSize: '0.9rem', color: 'var(--primary)' }}>Glucose Levels</h3>
                    </div>
                    <Line data={getChartData('Glucose', 'Glucose (mg/dL)', '#10b981')} options={chartOptions} />
                </div>
                <div className="card shadow-sm" style={{ padding: 20 }}>
                    <div className="chart-header" style={{ marginBottom: 15 }}>
                        <h3 style={{ fontSize: '0.9rem', color: 'var(--warning)' }}>Blood Pressure</h3>
                        <p style={{ fontSize: '0.7rem', color: 'var(--text-dim)' }}>Showing Systolic trend</p>
                    </div>
                    <Line data={getChartData('Blood Pressure', 'Systolic (mmHg)', '#f59e0b')} options={chartOptions} />
                </div>
            </div>
        </div>
    );
};

export default VitalsCharts;
