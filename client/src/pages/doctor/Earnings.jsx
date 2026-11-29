import { useEffect, useState } from 'react';
import API from '../../services/api';
import { Bar } from 'react-chartjs-2';
import { Chart as ChartJS, CategoryScale, LinearScale, BarElement, Tooltip, Legend } from 'chart.js';
ChartJS.register(CategoryScale, LinearScale, BarElement, Tooltip, Legend);

const DoctorEarnings = () => {
    const [data, setData] = useState({ totalEarnings: 0, payments: [], monthlyData: {} });
    const [loading, setLoading] = useState(true);
    useEffect(() => { API.get('/doctors/earnings').then(r => setData(r.data)).catch(() => { }).finally(() => setLoading(false)); }, []);
    const labels = Object.keys(data.monthlyData).slice(-6);
    const chartData = { labels, datasets: [{ label: 'Revenue (LKR)', data: labels.map(l => data.monthlyData[l]), backgroundColor: '#0ea5e9', borderRadius: 8 }] };

    return (
        <div>
            <div className="page-header">
                <h1 style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                    <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><line x1="12" y1="2" x2="12" y2="22" /><path d="M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6" /></svg>
                    Earnings Report
                </h1>
            </div>
            <div className="stats-grid" style={{ gridTemplateColumns: 'repeat(3, 1fr)' }}>
                {[
                    { label: 'Total Earnings', value: `LKR ${data.totalEarnings?.toLocaleString()}`, color: '#10b981', icon: <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><line x1="12" y1="2" x2="12" y2="22" /><path d="M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6" /></svg> },
                    { label: 'Total Payments', value: data.payments?.length, color: '#0ea5e9', icon: <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8Z" /><path d="M14 2v6h6" /><path d="M9 13h6M9 17h4" /></svg> },
                    { label: 'This Month', value: `LKR ${(Object.values(data.monthlyData).slice(-1)[0] || 0).toLocaleString()}`, color: '#6366f1', icon: <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><path d="M23 6L13.5 15.5L8.5 10.5L1 18" /><polyline points="17 6 23 6 23 12" /></svg> },
                ].map(s => (
                    <div key={s.label} className="stat-card">
                        <div className="stat-icon" style={{ background: `${s.color}20`, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                            <span style={{ color: s.color, display: 'flex' }}>{s.icon}</span>
                        </div>
                        <div className="stat-info"><h3 style={{ color: s.color, fontSize: '1.4rem' }}>{loading ? '...' : s.value}</h3><p>{s.label}</p></div>
                    </div>
                ))}
            </div>
            <div className="chart-box" style={{ marginBottom: 24 }}>
                <h3>Monthly Revenue (LKR)</h3>
                {labels.length > 0 ? <Bar data={chartData} options={{ responsive: true, plugins: { legend: { display: false } }, scales: { x: { ticks: { color: '#94a3b8' }, grid: { color: '#334155' } }, y: { ticks: { color: '#94a3b8' }, grid: { color: '#334155' } } } }} /> : <p style={{ color: 'var(--text-muted)' }}>No payment data yet</p>}
            </div>
            <div className="card">
                <h3 style={{ fontWeight: 700, marginBottom: 18 }}>Payment History</h3>
                {data.payments?.length === 0 ? <div className="empty-state"><p>No payments yet</p></div> : (
                    <div className="table-wrap"><table>
                        <thead><tr><th>Transaction ID</th><th>Amount</th><th>Method</th><th>Date</th><th>Status</th></tr></thead>
                        <tbody>{data.payments?.map(p => (
                            <tr key={p._id}>
                                <td style={{ fontFamily: 'monospace', fontSize: '0.82rem', color: 'var(--text-muted)' }}>{p.transactionId?.slice(-12)}</td>
                                <td style={{ fontWeight: 700, color: 'var(--accent)' }}>LKR {p.amount?.toLocaleString()}</td>
                                <td><span style={{ textTransform: 'capitalize' }}>{p.paymentMethod}</span></td>
                                <td style={{ color: 'var(--text-muted)' }}>{new Date(p.createdAt).toLocaleDateString()}</td>
                                <td><span className="badge badge-approved">{p.status}</span></td>
                            </tr>
                        ))}</tbody>
                    </table></div>
                )}
            </div>
        </div>
    );
};
export default DoctorEarnings;
