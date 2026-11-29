import { useEffect, useState } from 'react';
import API from '../../services/api';
import { Line } from 'react-chartjs-2';
import { Chart as ChartJS, CategoryScale, LinearScale, PointElement, LineElement, Tooltip, Legend, Filler } from 'chart.js';

ChartJS.register(CategoryScale, LinearScale, PointElement, LineElement, Tooltip, Legend, Filler);

const DoctorDashboard = () => {
    const [appointments, setAppointments] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        API.get('/appointments/doctor').then(r => setAppointments(r.data.appointments || [])).catch(() => { }).finally(() => setLoading(false));
    }, []);

    const stats = {
        total: appointments.length,
        pending: appointments.filter(a => a.status === 'pending').length,
        completed: appointments.filter(a => a.status === 'completed').length,
        todayCount: appointments.filter(a => a.date === new Date().toISOString().split('T')[0]).length,
    };

    const recent = appointments.slice(0, 6);

    const monthlyCount = appointments.reduce((acc, a) => {
        const m = a.date?.slice(0, 7) || '';
        acc[m] = (acc[m] || 0) + 1;
        return acc;
    }, {});
    const chartLabels = Object.keys(monthlyCount).sort().slice(-6);
    const chartData = { labels: chartLabels, datasets: [{ label: 'Appointments', data: chartLabels.map(l => monthlyCount[l]), borderColor: '#0ea5e9', backgroundColor: 'rgba(14,165,233,0.1)', fill: true, tension: 0.4, pointBackgroundColor: '#0ea5e9' }] };

    return (
        <div>
            <div className="page-header">
                <h1 style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                    <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><path d="M4.8 2.3A.3.3 0 1 0 5 2H4a2 2 0 0 0-2 2v5a6 6 0 0 0 6 6 6 6 0 0 0 6-6V4a2 2 0 0 0-2-2h-1" /><path d="M8 15v1a6 6 0 0 0 6 6 6 6 0 0 0 6-6v-4" /><circle cx="20" cy="10" r="2" /></svg>
                    Doctor Dashboard
                </h1>
            </div>
            <div className="stats-grid">
                {[
                    { label: 'Total Appointments', value: stats.total, icon: <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><path d="M16 4h2a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h2" /><rect x="8" y="2" width="8" height="4" rx="1" ry="1" /><path d="M12 11h4M12 16h4M8 11h.01M8 16h.01" /></svg>, color: '#0ea5e9' },
                    { label: "Today's Patients", value: stats.todayCount, icon: <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><rect x="3" y="4" width="18" height="18" rx="2" /><path d="M16 2v4M8 2v4M3 10h18" /></svg>, color: '#6366f1' },
                    { label: 'Pending Review', value: stats.pending, icon: <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="10" /><polyline points="12 6 12 12 16 14" /></svg>, color: '#f59e0b' },
                    { label: 'Completed', value: stats.completed, icon: <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><polyline points="20 6 9 17 4 12" /></svg>, color: '#10b981' },
                ].map(s => (
                    <div key={s.label} className="stat-card">
                        <div className="stat-icon" style={{ background: `${s.color}20`, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                            <span style={{ color: s.color, display: 'flex' }}>{s.icon}</span>
                        </div>
                        <div className="stat-info"><h3 style={{ color: s.color }}>{loading ? '...' : s.value}</h3><p>{s.label}</p></div>
                    </div>
                ))}
            </div>

            <div className="grid-2">
                <div className="chart-box">
                    <h3>Monthly Appointments Trend</h3>
                    <Line data={chartData} options={{ responsive: true, plugins: { legend: { display: false } }, scales: { x: { ticks: { color: '#94a3b8' }, grid: { color: '#334155' } }, y: { ticks: { color: '#94a3b8' }, grid: { color: '#334155' } } } }} />
                </div>

                <div className="card">
                    <h3 style={{ fontWeight: 700, marginBottom: 18 }}>Recent Appointments</h3>
                    {recent.length === 0 ? <div className="empty-state"><p>No appointments yet</p></div> :
                        recent.map(a => (
                            <div key={a._id} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '10px 0', borderBottom: '1px solid var(--border)' }}>
                                <div>
                                    <p style={{ fontWeight: 600, fontSize: '0.9rem' }}>{a.patientId?.name || 'Patient'}</p>
                                    <p style={{ color: 'var(--text-muted)', fontSize: '0.8rem' }}>{a.date} · {a.time}</p>
                                </div>
                                <div>
                                    <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                                        <span className={`badge badge-${a.status}`}>{a.status}</span>
                                        {a.status === 'approved' && (
                                            <button
                                                className="btn btn-success btn-sm"
                                                onClick={() => window.open(`/video-call/${a._id}`, '_blank')}
                                                style={{ padding: '2px 8px', fontSize: '0.7rem', display: 'flex', alignItems: 'center', gap: 4 }}
                                            >
                                                <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><path d="m22 8-6 4 6 4V8Z" /><rect x="2" y="6" width="14" height="12" rx="2" ry="2" /></svg>
                                                Video
                                            </button>
                                        )}
                                    </div>
                                </div>
                            </div>
                        ))
                    }
                </div>
            </div>
        </div>
    );
};

export default DoctorDashboard;
