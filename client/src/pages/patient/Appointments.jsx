import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import API from '../../services/api';
import toast from 'react-hot-toast';
import FeedbackForm from '../../components/FeedbackForm';

const PatientAppointments = () => {
    const [appointments, setAppointments] = useState([]);
    const [loading, setLoading] = useState(true);
    const [filter, setFilter] = useState('all');
    const [selectedFeedbackAppt, setSelectedFeedbackAppt] = useState(null);
    const navigate = useNavigate();

    const load = async () => {
        try {
            const { data } = await API.get('/appointments/patient');
            setAppointments(data.appointments);
        } catch (e) { } finally { setLoading(false); }
    };
    useEffect(() => { load(); }, []);

    const cancel = async (id) => {
        if (!window.confirm('Cancel this appointment?')) return;
        try {
            await API.put(`/appointments/${id}/cancel`, { reason: 'Patient request' });
            toast.success('Appointment cancelled');
            load();
        } catch (e) { toast.error('Failed to cancel'); }
    };

    const tabs = ['all', 'pending', 'approved', 'completed', 'cancelled'];
    const filtered = filter === 'all' ? appointments : appointments.filter(a => a.status === filter);

    return (
        <div>
            <div className="page-header">
                <h1 style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                    <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><path d="M16 4h2a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h2" /><rect x="8" y="2" width="8" height="4" rx="1" ry="1" /><path d="M12 11h4M12 16h4M8 11h.01M8 16h.01" /></svg>
                    My Appointments
                </h1>
                <button className="btn btn-primary" onClick={() => navigate('/patient/doctors')}>+ New Booking</button>
            </div>
            <div className="tabs">{tabs.map(t => <button key={t} className={`tab${filter === t ? ' active' : ''}`} onClick={() => setFilter(t)}>{t.charAt(0).toUpperCase() + t.slice(1)} {t === 'all' ? `(${appointments.length})` : `(${appointments.filter(a => a.status === t).length})`}</button>)}</div>

            {loading ? <div style={{ textAlign: 'center', padding: 60 }}><span className="spinner" /></div> :
                filtered.length === 0 ? <div className="empty-state">
                    <div style={{ color: 'var(--text-dim)', marginBottom: 12 }}>
                        <svg width="60" height="60" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"><path d="M22 13V6a2 2 0 0 0-2-2H4a2 2 0 0 0-2 2v12a2 2 0 0 0 2 2h9" /><path d="m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7" /><path d="M19 16v6" /><path d="M16 19h6" /></svg>
                    </div>
                    <p>No {filter === 'all' ? '' : filter} appointments</p>
                </div> :
                    filtered.map(a => (
                        <div key={a._id} className="appt-card">
                            <div style={{ display: 'flex', gap: 14, alignItems: 'center' }}>
                                <div style={{ width: 46, height: 46, borderRadius: '50%', background: 'linear-gradient(135deg,#0ea5e9,#6366f1)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 700, color: '#fff', flexShrink: 0, fontSize: '0.9rem' }}>
                                    {a.doctorId?.userId?.name?.split(' ').map(n => n[0]).join('').slice(0, 2)}
                                </div>
                                <div>
                                    <p style={{ fontWeight: 700, fontSize: '0.95rem' }}>{a.doctorId?.userId?.name || 'Doctor'}</p>
                                    <p style={{ color: 'var(--primary)', fontSize: '0.82rem', fontWeight: 600 }}>{a.doctorId?.specialization}</p>
                                    <p style={{ color: 'var(--text-muted)', fontSize: '0.8rem', display: 'flex', alignItems: 'center', gap: 6 }}>
                                        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect x="3" y="4" width="18" height="18" rx="2" /><path d="M16 2v4M8 2v4M3 10h18" /></svg> {a.date} ·
                                        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="10" /><polyline points="12 6 12 12 16 14" /></svg> {a.time}
                                    </p>
                                </div>
                            </div>
                            <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-end', gap: 8 }}>
                                <span className={`badge badge-${a.status}`}>{a.status}</span>
                                <span className={`badge badge-${a.paymentStatus}`}>{a.paymentStatus}</span>
                                <div style={{ display: 'flex', gap: 8, marginTop: 4 }}>
                                    {a.paymentStatus === 'unpaid' && a.status !== 'cancelled' && a.status !== 'rejected' && (
                                        <button className="btn btn-success btn-sm" onClick={() => navigate(`/patient/pay/${a._id}`)}>Pay</button>
                                    )}
                                    {(a.status === 'pending' || a.status === 'approved') && (
                                        <>
                                            <button className="btn btn-outline btn-sm" onClick={() => navigate(`/patient/messages?contact=${a.doctorId?.userId?._id}`)}>Chat</button>
                                            <button className="btn btn-danger btn-sm" onClick={() => cancel(a._id)}>Cancel</button>
                                            <button className="btn btn-success btn-sm" onClick={() => window.open(`/video-call/${a._id}`, '_blank')} style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
                                                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><path d="m22 8-6 4 6 4V8Z" /><rect x="2" y="6" width="14" height="12" rx="2" ry="2" /></svg>
                                                Join Video
                                            </button>
                                        </>
                                    )}
                                    {a.status === 'completed' && (
                                        <button className="btn btn-primary btn-sm" onClick={() => setSelectedFeedbackAppt(a)}>Give Feedback</button>
                                    )}
                                </div>
                            </div>
                        </div>
                    ))
            }

            {selectedFeedbackAppt && (
                <FeedbackForm
                    appointmentId={selectedFeedbackAppt._id}
                    doctorName={selectedFeedbackAppt.doctorId?.userId?.name}
                    onClose={() => setSelectedFeedbackAppt(null)}
                    onSuccess={load}
                />
            )}
        </div>
    );
};

export default PatientAppointments;
