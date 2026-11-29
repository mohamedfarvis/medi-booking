import { useEffect, useState } from 'react';
import API from '../../services/api';

const AdminRevenue = () => {
    const [payments, setPayments] = useState([]);
    const [loading, setLoading] = useState(true);
    useEffect(() => { API.get('/admin/revenue').then(r => setPayments(r.data.payments)).catch(() => { }).finally(() => setLoading(false)); }, []);

    const total = payments.reduce((s, p) => s + p.amount, 0);
    const byMethod = payments.reduce((acc, p) => { acc[p.paymentMethod] = (acc[p.paymentMethod] || 0) + p.amount; return acc; }, {});

    return (
        <div>
            <div className="page-header">
                <h1 style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                    <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><line x1="12" y1="2" x2="12" y2="22" /><path d="M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6" /></svg>
                    Revenue Dashboard
                </h1>
            </div>
            <div className="stats-grid" style={{ gridTemplateColumns: 'repeat(4,1fr)', marginBottom: 24 }}>
                {[
                    { label: 'Total Revenue', value: `LKR ${total.toLocaleString()}`, icon: <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><line x1="12" y1="2" x2="12" y2="22" /><path d="M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6" /></svg>, color: '#10b981' },
                    { label: 'Transactions', value: payments.length, icon: <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8Z" /><path d="M14 2v6h6" /><path d="M9 13h6M9 17h4" /></svg>, color: '#0ea5e9' },
                    { label: 'Card Payments', value: `LKR ${(byMethod.card || 0).toLocaleString()}`, icon: <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><rect x="1" y="4" width="22" height="16" rx="2" ry="2" /><line x1="1" y1="10" x2="23" y2="10" /></svg>, color: '#6366f1' },
                    { label: 'Online Payments', value: `LKR ${(byMethod.online || 0).toLocaleString()}`, icon: <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="10" /><line x1="2" y1="12" x2="22" y2="12" /><path d="M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z" /></svg>, color: '#f59e0b' },
                ].map(s => (
                    <div key={s.label} className="stat-card">
                        <div className="stat-icon" style={{ background: `${s.color}20`, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                            <span style={{ color: s.color, display: 'flex' }}>{s.icon}</span>
                        </div>
                        <div className="stat-info"><h3 style={{ color: s.color, fontSize: '1.1rem' }}>{loading ? '...' : s.value}</h3><p>{s.label}</p></div>
                    </div>
                ))}
            </div>
            {loading ? <div style={{ textAlign: 'center', padding: 60 }}><span className="spinner" /></div> : (
                <div className="table-wrap"><table>
                    <thead><tr><th>Transaction ID</th><th>Patient</th><th>Doctor</th><th>Amount</th><th>Method</th><th>Date</th><th>Status</th></tr></thead>
                    <tbody>{payments.map(p => (
                        <tr key={p._id}>
                            <td style={{ fontFamily: 'monospace', fontSize: '0.8rem', color: 'var(--text-muted)' }}>{p.transactionId?.slice(-12)}</td>
                            <td style={{ fontWeight: 600 }}>{p.patientId?.name || '—'}</td>
                            <td style={{ color: 'var(--text-muted)' }}>{p.doctorId?.userId?.name || '—'}</td>
                            <td style={{ fontWeight: 700, color: 'var(--accent)' }}>LKR {p.amount?.toLocaleString()}</td>
                            <td><span style={{ textTransform: 'capitalize' }}>{p.paymentMethod}</span></td>
                            <td style={{ color: 'var(--text-muted)', fontSize: '0.82rem' }}>{new Date(p.createdAt).toLocaleDateString()}</td>
                            <td><span className="badge badge-approved">{p.status}</span></td>
                        </tr>
                    ))}</tbody>
                </table></div>
            )}
        </div>
    );
};
export default AdminRevenue;
