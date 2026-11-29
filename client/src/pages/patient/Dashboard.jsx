import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import API from '../../services/api';
import { useAuth } from '../../context/AuthContext';

const PatientDashboard = () => {
    const { user } = useAuth();
    const navigate = useNavigate();
    const [stats, setStats] = useState({ total: 0, pending: 0, completed: 0, upcoming: 0 });
    const [appointments, setAppointments] = useState([]);
    const [doctors, setDoctors] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const load = async () => {
            try {
                const [appRes, docRes] = await Promise.all([
                    API.get('/appointments/patient'),
                    API.get('/doctors')
                ]);

                const apps = appRes.data.appointments || [];
                setAppointments(apps.slice(0, 5));
                setDoctors(docRes.data.doctors || []);

                setStats({
                    total: apps.length,
                    pending: apps.filter(a => a.status === 'pending').length,
                    completed: apps.filter(a => a.status === 'completed').length,
                    upcoming: apps.filter(a => a.status === 'approved').length,
                });
            } catch (e) {
                console.error('Dashboard load error:', e);
            } finally {
                setLoading(false);
            }
        };
        load();
    }, []);

    return (
        <div className="patient-dashboard">
            <div className="page-header" style={{ marginBottom: 30 }}>
                <h1 style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                    <span style={{ animation: 'wave 2s infinite ease-in-out', transformOrigin: '70% 70%' }}>
                        <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="#f59e0b" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M18 11V6a2 2 0 0 0-2-2v0a2 2 0 0 0-2 2v5" /><path d="M14 10V4a2 2 0 0 0-2-2v0a2 2 0 0 0-2 2v10" /><path d="M10 10.5V6a2 2 0 0 0-2-2v0a2 2 0 0 0-2 2v8" /><path d="M18 8a2 2 0 1 1 4 0v6a8 8 0 0 1-8 8h-2c-2.8 0-4.5-.86-5.99-2.34l-3.6-3.6a2 2 0 0 1 2.83-2.82L7 15" /></svg>
                    </span>
                    Welcome, {user?.name?.split(' ')[0]}!
                </h1>
                <p style={{ color: 'var(--text-muted)', fontSize: '0.95rem', fontWeight: 500 }}>Find a doctor and book your next appointment today.</p>
                <Link to="/patient/doctors" className="btn btn-primary">
                    <svg width="16" height="16" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 4v16m8-8H4" /></svg>
                    Book New Appointment
                </Link>
            </div>

            {/* Stats */}
            <div className="stats-grid">
                {[
                    { label: 'Total Visits', value: stats.total, icon: <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><rect x="3" y="4" width="18" height="18" rx="2" /><path d="M16 2v4M8 2v4M3 10h18" /></svg>, color: '#16a34a' },
                    { label: 'Pending', value: stats.pending, icon: <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="10" /><polyline points="12 6 12 12 16 14" /></svg>, color: '#f59e0b' },
                    { label: 'Approved', value: stats.upcoming, icon: <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><polyline points="20 6 9 17 4 12" /></svg>, color: '#10b981' },
                    { label: 'Completed', value: stats.completed, icon: <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><path d="M6 9H4.5a2.5 2.5 0 0 1 0-5H6M18 9h1.5a2.5 2.5 0 0 0 0-5H18M4 22h16M10 14.66V17c0 .55-.47.98-.97 1.21C7.85 18.75 7 20.24 7 22h10c0-1.76-.85-3.25-2.03-3.79-.5-.23-.97-.66-.97-1.21v-2.34c0-1.07 1.58-1.54 2-2.66 1.41-3.66-2-5.33-4-5.33s-5.41 1.67-4 5.33c.42 1.12 2 1.59 2 2.66Z" /></svg>, color: '#6366f1' },
                ].map(s => (
                    <div key={s.label} className="stat-card">
                        <div className="stat-icon" style={{ background: `${s.color}15`, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                            <span style={{ color: s.color, display: 'flex' }}>{s.icon}</span>
                        </div>
                        <div className="stat-info">
                            <h3 style={{ color: s.color }}>{loading ? '...' : s.value}</h3>
                            <p>{s.label}</p>
                        </div>
                    </div>
                ))}
            </div>

            <div className="grid-2">
                {/* Featured Doctors Section */}
                <div className="card">
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 }}>
                        <h3 style={{ fontWeight: 700, fontSize: '1.05rem' }}>Top Rated Doctors</h3>
                        <Link to="/patient/doctors" style={{ color: 'var(--primary)', fontSize: '0.82rem', fontWeight: 600 }}>See all</Link>
                    </div>

                    {loading ? (
                        <div style={{ padding: '20px 0', textAlign: 'center' }}><span className="spinner" /></div>
                    ) : doctors.length === 0 ? (
                        <p style={{ color: 'var(--text-dim)', fontSize: '0.85rem' }}>No doctors found.</p>
                    ) : (
                        <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
                            {doctors.slice(0, 3).map((doc) => (
                                <div
                                    key={doc._id}
                                    className="doctor-item-compact"
                                    onClick={() => navigate(`/patient/book/${doc._id}`)}
                                    style={{
                                        display: 'flex', alignItems: 'center', gap: 14, padding: '14px',
                                        background: '#fff', border: '1px solid var(--border)', borderRadius: 12,
                                        cursor: 'pointer', transition: 'all 0.2s ease'
                                    }}
                                >
                                    <div style={{
                                        width: 44, height: 44, borderRadius: 12, background: 'var(--primary-xlight)',
                                        color: 'var(--primary)', display: 'flex', alignItems: 'center', justifyContent: 'center',
                                        fontWeight: 800, fontSize: '0.9rem', border: '1px solid var(--primary-light)'
                                    }}>
                                        {doc.userId?.name?.split(' ').map(n => n[0]).join('').slice(0, 2).toUpperCase()}
                                    </div>
                                    <div style={{ flex: 1 }}>
                                        <p style={{ fontWeight: 700, fontSize: '0.9rem', color: 'var(--text)' }}>{doc.userId?.name}</p>
                                        <p style={{ color: 'var(--primary)', fontSize: '0.78rem', fontWeight: 600 }}>{doc.specialization}</p>
                                    </div>
                                    <button className="btn btn-primary btn-sm" style={{ padding: '6px 14px' }}>Book</button>
                                </div>
                            ))}
                        </div>
                    )}
                </div>

                {/* Recent Appointments */}
                <div className="card">
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 }}>
                        <h3 style={{ fontWeight: 700, fontSize: '1.05rem' }}>Recent Activity</h3>
                        <Link to="/patient/appointments" style={{ color: 'var(--primary)', fontSize: '0.82rem', fontWeight: 600 }}>History</Link>
                    </div>
                    {loading ? (
                        <div style={{ padding: '20px 0', textAlign: 'center' }}><span className="spinner" /></div>
                    ) : appointments.length === 0 ? (
                        <div className="empty-state" style={{ padding: '20px 0' }}>
                            <p style={{ fontSize: '0.85rem' }}>No recent appointments found.</p>
                        </div>
                    ) : (
                        <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                            {appointments.map(a => (
                                <div key={a._id} className="appt-card" style={{ margin: 0, padding: '14px 18px' }}>
                                    <div>
                                        <p style={{ fontWeight: 700, fontSize: '0.88rem' }}>{a.doctorId?.userId?.name || 'MediBook Doctor'}</p>
                                        <p style={{ color: 'var(--text-dim)', fontSize: '0.8rem', marginTop: 2 }}>{a.date} at {a.time}</p>
                                    </div>
                                    <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                                        <span className={`badge badge-${a.status}`}>{a.status}</span>
                                        {a.status === 'approved' && (
                                            <button
                                                className="btn btn-success btn-sm"
                                                onClick={() => window.open(`/video-call/${a._id}`, '_blank')}
                                                style={{ padding: '2px 8px', fontSize: '0.7rem', display: 'flex', alignItems: 'center', gap: 4 }}
                                            >
                                                <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><path d="m22 8-6 4 6 4V8Z" /><rect x="2" y="6" width="14" height="12" rx="2" ry="2" /></svg>
                                                Join
                                            </button>
                                        )}
                                    </div>
                                </div>
                            ))}
                        </div>
                    )}
                </div>
            </div>

            {/* Quick Actions Card */}
            <div className="card" style={{ marginTop: 20 }}>
                <h3 style={{ fontWeight: 700, marginBottom: 18, fontSize: '1.05rem' }}>Services & Care</h3>
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: 14 }}>
                    {[
                        { to: '/patient/doctors', icon: <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><circle cx="11" cy="11" r="8" /><line x1="21" y1="21" x2="16.65" y2="16.65" /></svg>, label: 'Search Doctors', desc: 'Browse specialists & hospitals' },
                        { to: '/patient/appointments', icon: <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><path d="M16 4h2a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h2" /><rect x="8" y="2" width="8" height="4" rx="1" ry="1" /><path d="M12 11h4M12 16h4M8 11h.01M8 16h.01" /></svg>, label: 'My Bookings', desc: 'Track your upcoming visits' },
                        { to: '/patient/prescriptions', icon: <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><path d="m10.5 20.5 10-10a4.95 4.95 0 1 0-7-7l-10 10a4.95 4.95 0 1 0 7 7Z" /><path d="m8.5 8.5 7 7" /></svg>, label: 'Prescriptions', desc: 'View digital health reports' },
                        { to: '/patient/profile', icon: <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" /><circle cx="12" cy="7" r="4" /></svg>, label: 'My Profile', desc: 'Manage your personal details' },
                    ].map(item => (
                        <Link key={item.to} to={item.to}
                            style={{
                                display: 'flex', alignItems: 'center', gap: 14, padding: '16px',
                                background: '#fff', borderRadius: 12, border: '1px solid var(--border)',
                                transition: 'all 0.2s ease'
                            }}
                            className="dashboard-action-link"
                        >
                            <span style={{ color: 'var(--primary)', display: 'flex' }}>{item.icon}</span>
                            <div>
                                <p style={{ fontWeight: 700, fontSize: '0.9rem', color: 'var(--text)' }}>{item.label}</p>
                                <p style={{ color: 'var(--text-dim)', fontSize: '0.78rem', marginTop: 2 }}>{item.desc}</p>
                            </div>
                        </Link>
                    ))}
                </div>
            </div>
        </div>
    );
};

export default PatientDashboard;
