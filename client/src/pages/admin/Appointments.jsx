import { useEffect, useState } from 'react';
import API from '../../services/api';

const AdminAppointments = () => {
    const [appointments, setAppointments] = useState([]);
    const [loading, setLoading] = useState(true);
    const [filter, setFilter] = useState('all');
    useEffect(() => { API.get('/admin/appointments').then(r => setAppointments(r.data.appointments)).catch(() => { }).finally(() => setLoading(false)); }, []);

    const tabs = ['all', 'pending', 'approved', 'completed', 'cancelled', 'rejected'];
    const filtered = filter === 'all' ? appointments : appointments.filter(a => a.status === filter);

    return (
        <div>
            <div className="page-header">
                <h1 style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                    <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><rect x="3" y="4" width="18" height="18" rx="2" /><path d="M16 2v4M8 2v4M3 10h18" /></svg>
                    All Appointments
                </h1>
                <span style={{ color: 'var(--text-muted)', fontSize: '0.9rem' }}>Total: {appointments.length}</span>
            </div>
            <div className="tabs">{tabs.map(t => <button key={t} className={`tab${filter === t ? ' active' : ''}`} onClick={() => setFilter(t)}>{t.charAt(0).toUpperCase() + t.slice(1)} ({t === 'all' ? appointments.length : appointments.filter(a => a.status === t).length})</button>)}</div>
            {loading ? <div style={{ textAlign: 'center', padding: 60 }}><span className="spinner" /></div> :
                filtered.length === 0 ? <div className="empty-state"><p>No appointments found</p></div> : (
                    <div className="table-wrap"><table>
                        <thead><tr><th>Patient</th><th>Doctor</th><th>Date</th><th>Time</th><th>Status</th><th>Payment</th></tr></thead>
                        <tbody>{filtered.map(a => (
                            <tr key={a._id}>
                                <td><div style={{ fontWeight: 600 }}>{a.patientId?.name || '—'}</div><div style={{ color: 'var(--text-muted)', fontSize: '0.8rem' }}>{a.patientId?.email}</div></td>
                                <td><div style={{ fontWeight: 600 }}>{a.doctorId?.userId?.name || '—'}</div><div style={{ color: 'var(--primary)', fontSize: '0.8rem' }}>{a.doctorId?.specialization}</div></td>
                                <td>{a.date}</td>
                                <td>{a.time}</td>
                                <td><span className={`badge badge-${a.status}`}>{a.status}</span></td>
                                <td><span className={`badge badge-${a.paymentStatus}`}>{a.paymentStatus}</span></td>
                            </tr>
                        ))}</tbody>
                    </table></div>
                )}
        </div>
    );
};
export default AdminAppointments;
