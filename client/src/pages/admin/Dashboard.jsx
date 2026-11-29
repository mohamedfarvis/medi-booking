import { useEffect, useState } from 'react';
import API from '../../services/api';
import { Line, Doughnut, Bar } from 'react-chartjs-2';
import { Chart as ChartJS, ArcElement, CategoryScale, LinearScale, PointElement, LineElement, BarElement, Tooltip, Legend, Filler } from 'chart.js';
ChartJS.register(ArcElement, CategoryScale, LinearScale, PointElement, LineElement, BarElement, Tooltip, Legend, Filler);

const AdminDashboard = () => {
    const [stats, setStats] = useState(null);
    const [loading, setLoading] = useState(true);
    useEffect(() => { API.get('/admin/stats').then(r => setStats(r.data)).catch(() => { }).finally(() => setLoading(false)); }, []);

    if (loading) return (
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', height: '60vh', flexDirection: 'column', gap: 16 }}>
            <span className="spinner" style={{ width: 40, height: 40, borderWidth: 3 }} />
            <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem' }}>Loading dashboard...</p>
        </div>
    );

    const chartOptions = {
        responsive: true,
        plugins: { legend: { labels: { color: '#475569', font: { size: 12 } } } },
        scales: {
            x: { ticks: { color: '#94a3b8', font: { size: 11 } }, grid: { color: '#f1f5f9' } },
            y: { ticks: { color: '#94a3b8', font: { size: 11 } }, grid: { color: '#f1f5f9' } },
        },
    };

    const revenueLabels = stats?.monthlyRevenue?.map(m => m._id) || [];
    const lineData = {
        labels: revenueLabels,
        datasets: [{
            label: 'Revenue (LKR)',
            data: stats?.monthlyRevenue?.map(m => m.total) || [],
            borderColor: '#16a34a',
            backgroundColor: 'rgba(22,163,74,0.07)',
            fill: true, tension: 0.4,
            pointBackgroundColor: '#16a34a',
            pointBorderColor: '#fff', pointBorderWidth: 2, pointRadius: 5,
        }],
    };

    const apptStats = stats?.appointmentStats || [];
    const doughnutData = {
        labels: apptStats.map(a => a._id),
        datasets: [{
            data: apptStats.map(a => a.count),
            backgroundColor: ['#f59e0b', '#16a34a', '#0ea5e9', '#ef4444', '#6366f1'],
            borderWidth: 3, borderColor: '#fff', hoverOffset: 10,
        }],
    };

    const barData = {
        labels: revenueLabels,
        datasets: [{
            label: 'Appointments',
            data: stats?.monthlyRevenue?.map(m => m.count) || [],
            backgroundColor: 'rgba(22,163,74,0.75)',
            borderRadius: 8, borderSkipped: false,
            hoverBackgroundColor: '#16a34a',
        }],
    };

    return (
        <div>
            <div className="page-header">
                <h1>
                    <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="#16a34a" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><rect x="3" y="3" width="7" height="7" rx="1" /><rect x="14" y="3" width="7" height="7" rx="1" /><rect x="3" y="14" width="7" height="7" rx="1" /><rect x="14" y="14" width="7" height="7" rx="1" /></svg>
                    Admin Dashboard
                </h1>
                <span style={{ fontSize: '0.82rem', color: 'var(--text-muted)', fontWeight: 500, display: 'flex', alignItems: 'center', gap: 6 }}>
                    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><rect x="3" y="4" width="18" height="18" rx="2" /><path d="M16 2v4M8 2v4M3 10h18" /></svg>
                    {new Date().toLocaleDateString('en-US', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}
                </span>
            </div>

            <div className="stats-grid">
                {[
                    { label: 'Total Patients', value: stats?.totalPatients, icon: <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2" /><circle cx="9" cy="7" r="4" /><path d="M23 21v-2a4 4 0 0 0-3-3.87" /><path d="M16 3.13a4 4 0 0 1 0 7.75" /></svg>, color: '#0ea5e9', bg: '#eff6ff' },
                    { label: 'Approved Doctors', value: stats?.totalDoctors, icon: <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><path d="M4.8 2.3A.3.3 0 1 0 5 2H4a2 2 0 0 0-2 2v5a6 6 0 0 0 6 6 6 6 0 0 0 6-6V4a2 2 0 0 0-2-2h-1" /><path d="M8 15v1a6 6 0 0 0 6 6 6 6 0 0 0 6-6v-4" /><circle cx="20" cy="10" r="2" /></svg>, color: '#16a34a', bg: '#f0fdf4' },
                    { label: 'Appointments', value: stats?.totalAppointments, icon: <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><rect x="3" y="4" width="18" height="18" rx="2" /><path d="M16 2v4M8 2v4M3 10h18" /></svg>, color: '#7c3aed', bg: '#f5f3ff' },
                    { label: 'Total Revenue', value: `LKR ${(stats?.totalRevenue || 0).toLocaleString()}`, icon: <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><line x1="12" y1="2" x2="12" y2="22" /><path d="M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6" /></svg>, color: '#d97706', bg: '#fffbeb' },
                ].map(s => (
                    <div key={s.label} className="stat-card" style={{ background: '#fff', border: '1px solid var(--border)', borderRadius: 16, padding: '24px' }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
                            <div className="stat-icon" style={{ background: s.bg, color: s.color, width: 48, height: 48, borderRadius: 12, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                                <span style={{ display: 'flex' }}>{s.icon}</span>
                            </div>
                            <div className="stat-info">
                                <h3 style={{ color: s.color, fontSize: typeof s.value === 'string' ? '1.2rem' : '1.9rem' }}>{s.value}</h3>
                                <p>{s.label}</p>
                            </div>
                        </div>
                    </div>
                ))}
            </div>

            <div className="grid-2" style={{ marginBottom: 20 }}>
                <div className="chart-box">
                    <h3>Monthly Revenue</h3>
                    {revenueLabels.length > 0
                        ? <Line data={lineData} options={{ ...chartOptions, plugins: { ...chartOptions.plugins, legend: { display: false } } }} />
                        : <p style={{ color: 'var(--text-muted)', textAlign: 'center', padding: 40 }}>No data yet</p>}
                </div>
                <div className="chart-box">
                    <h3>Appointment Status</h3>
                    {apptStats.length > 0
                        ? <Doughnut data={doughnutData} options={{ responsive: true, plugins: { legend: { labels: { color: '#475569' } } }, cutout: '68%' }} />
                        : <p style={{ color: 'var(--text-muted)', textAlign: 'center', padding: 40 }}>No data yet</p>}
                </div>
            </div>
            <div className="chart-box">
                <h3>Monthly Appointment Count</h3>
                {revenueLabels.length > 0
                    ? <Bar data={barData} options={{ ...chartOptions, plugins: { ...chartOptions.plugins, legend: { display: false } } }} />
                    : <p style={{ color: 'var(--text-muted)', textAlign: 'center', padding: 40 }}>No data yet</p>}
            </div>
        </div>
    );
};

export default AdminDashboard;
