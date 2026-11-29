import { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import API from '../../services/api';

const DoctorDetail = () => {
    const { id } = useParams();
    const navigate = useNavigate();
    const [doctor, setDoctor] = useState(null);
    const [feedbacks, setFeedbacks] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const load = async () => {
            try {
                const [doctorRes, feedbackRes] = await Promise.all([
                    API.get(`/doctors/${id}`),
                    API.get(`/feedback/doctor/${id}`)
                ]);
                setDoctor(doctorRes.data.doctor);
                setFeedbacks(feedbackRes.data.data);
            } catch (e) { } finally { setLoading(false); }
        };
        load();
    }, [id]);

    if (loading) return <div style={{ textAlign: 'center', padding: 80 }}><span className="spinner" style={{ width: 40, height: 40, borderWidth: 3 }} /></div>;
    if (!doctor) return <div className="empty-state"><p>Doctor not found</p></div>;

    const initials = doctor.userId?.name?.split(' ').map(n => n[0]).join('').slice(0, 2).toUpperCase();

    return (
        <div>
            <button onClick={() => navigate(-1)} className="btn btn-outline btn-sm" style={{ marginBottom: 20, display: 'flex', alignItems: 'center', gap: 6 }}>
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><line x1="19" y1="12" x2="5" y2="12" /><polyline points="12 19 5 12 12 5" /></svg>
                Back
            </button>

            <div className="grid-2">
                {/* Doctor Card */}
                <div className="card">
                    <div style={{ display: 'flex', gap: 20, alignItems: 'flex-start', marginBottom: 24 }}>
                        <div style={{ width: 80, height: 80, borderRadius: '50%', background: 'linear-gradient(135deg,#0ea5e9,#6366f1)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '1.8rem', fontWeight: 700, color: '#fff', flexShrink: 0, overflow: 'hidden' }}>
                            {doctor.userId?.profileImage ? (
                                <img src={`${API.defaults.baseURL.replace('/api', '')}${doctor.userId.profileImage}`} alt={doctor.userId.name} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                            ) : initials}
                        </div>
                        <div>
                            <h2 style={{ fontFamily: 'Outfit', fontSize: '1.4rem', fontWeight: 700 }}>{doctor.userId?.name}</h2>
                            <p style={{ color: 'var(--primary)', fontWeight: 600, marginBottom: 6 }}>{doctor.specialization}</p>
                            <div className="stars" style={{ marginBottom: 6 }}>{'★'.repeat(Math.round(doctor.rating || 4))} <span style={{ color: 'var(--text-muted)', fontSize: '0.82rem' }}>({doctor.totalReviews} reviews)</span></div>
                            <span style={{ background: 'rgba(16,185,129,0.15)', color: '#10b981', padding: '3px 10px', borderRadius: 20, fontSize: '0.78rem', fontWeight: 600 }}>✓ Verified</span>
                        </div>
                    </div>

                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 14, marginBottom: 20 }}>
                        {[
                            { icon: <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z" /><polyline points="9 22 9 12 15 12 15 22" /></svg>, label: 'Hospital', value: doctor.hospitalName },
                            { icon: <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="10" /><polyline points="12 6 12 12 16 14" /></svg>, label: 'Experience', value: `${doctor.experience} years` },
                            { icon: <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z" /></svg>, label: 'Phone', value: doctor.userId?.phone || 'N/A' },
                            { icon: <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><rect x="2" y="7" width="20" height="14" rx="2" ry="2" /><path d="M16 21V5a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v16" /></svg>, label: 'Department', value: doctor.department || doctor.specialization },
                        ].map(item => (
                            <div key={item.label} style={{ background: 'var(--bg)', padding: '12px', borderRadius: 8, border: '1px solid var(--border)' }}>
                                <p style={{ color: 'var(--text-dim)', fontSize: '0.78rem', marginBottom: 4, display: 'flex', alignItems: 'center', gap: 6 }}>
                                    <span style={{ color: 'var(--primary)', display: 'flex' }}>{item.icon}</span> {item.label}
                                </p>
                                <p style={{ fontWeight: 600, fontSize: '0.88rem' }}>{item.value}</p>
                            </div>
                        ))}
                    </div>

                    {doctor.bio && <p style={{ color: 'var(--text-muted)', fontSize: '0.88rem', lineHeight: 1.7, marginBottom: 20, borderTop: '1px solid var(--border)', paddingTop: 16 }}>{doctor.bio}</p>}

                    {doctor.qualifications?.length > 0 && (
                        <div style={{ marginBottom: 20 }}>
                            <p style={{ fontWeight: 600, fontSize: '0.85rem', marginBottom: 10 }}>Qualifications</p>
                            <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                                {doctor.qualifications.map(q => (
                                    <span key={q} style={{ background: 'rgba(99,102,241,0.1)', color: '#818cf8', padding: '4px 12px', borderRadius: 20, fontSize: '0.8rem', fontWeight: 600 }}>{q}</span>
                                ))}
                            </div>
                        </div>
                    )}

                    <div style={{ display: 'flex', gap: 12, alignItems: 'center', background: 'var(--bg)', padding: '16px', borderRadius: 10, border: '1px solid var(--border)' }}>
                        <div style={{ flex: 1 }}>
                            <p style={{ color: 'var(--text-muted)', fontSize: '0.82rem' }}>Consultation Fee</p>
                            <p style={{ fontSize: '1.5rem', fontWeight: 700, color: 'var(--accent)' }}>LKR {doctor.fees?.toLocaleString()}</p>
                        </div>
                        <div style={{ display: 'flex', gap: 10 }}>
                            <button className="btn btn-outline" style={{ display: 'flex', alignItems: 'center', gap: 8 }} onClick={() => navigate(`/patient/messages?contact=${doctor.userId?._id}`)}>
                                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z" /></svg>
                                Message
                            </button>
                            <button className="btn btn-primary" style={{ flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8 }} onClick={() => navigate(`/patient/book/${doctor.id}`)}>
                                Book Now
                                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><line x1="5" y1="12" x2="19" y2="12" /><polyline points="12 5 19 12 12 19" /></svg>
                            </button>
                        </div>
                    </div>
                </div>

                {/* Available Slots */}
                <div className="card">
                    <h3 style={{ fontWeight: 700, marginBottom: 18, display: 'flex', alignItems: 'center', gap: 10 }}>
                        <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><rect x="3" y="4" width="18" height="18" rx="2" /><path d="M16 2v4M8 2v4M3 10h18" /></svg>
                        Available Slots
                    </h3>
                    {doctor.availableSlots?.length === 0 ? (
                        <div className="empty-state"><p>No slots available</p></div>
                    ) : (
                        Object.entries(doctor.availableSlots.reduce((acc, slot) => {
                            (acc[slot.day] = acc[slot.day] || []).push(slot);
                            return acc;
                        }, {})).map(([day, slots]) => (
                            <div key={day} style={{ marginBottom: 16 }}>
                                <p style={{ fontWeight: 600, fontSize: '0.85rem', color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.05em', marginBottom: 8 }}>{day}</p>
                                <div className="slot-grid">
                                    {slots.map((s, i) => (
                                        <div key={i} className={`slot-btn${s.isBooked ? ' booked' : ''}`}>{s.startTime} – {s.endTime}</div>
                                    ))}
                                </div>
                            </div>
                        ))
                    )}
                </div>
            </div>

            {/* Feedbacks Section */}
            <div className="card" style={{ marginTop: 24 }}>
                <h3 style={{ fontWeight: 700, marginBottom: 20, display: 'flex', alignItems: 'center', gap: 10 }}>
                    <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z" /></svg>
                    Patient Reviews ({feedbacks.length})
                </h3>

                {feedbacks.length === 0 ? (
                    <div className="empty-state" style={{ padding: '40px 0' }}><p>No reviews yet for this doctor.</p></div>
                ) : (
                    <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
                        {feedbacks.map((f) => (
                            <div key={f._id} style={{ borderBottom: '1px solid var(--border-light)', paddingBottom: 16 }}>
                                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 8 }}>
                                    <div style={{ display: 'flex', gap: 12, alignItems: 'center' }}>
                                        <div style={{ width: 36, height: 36, borderRadius: '50%', background: 'var(--bg-card2)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 600, fontSize: '0.8rem', color: 'var(--primary)', border: '1px solid var(--border)' }}>
                                            {f.patientId?.profileImage ? (
                                                <img src={`${API.defaults.baseURL.replace('/api', '')}${f.patientId.profileImage}`} alt={f.patientId.name} style={{ width: '100%', height: '100%', objectFit: 'cover', borderRadius: '50%' }} />
                                            ) : f.patientId?.name?.charAt(0)}
                                        </div>
                                        <div>
                                            <p style={{ fontWeight: 600, fontSize: '0.9rem' }}>{f.patientId?.name}</p>
                                            <p style={{ fontSize: '0.75rem', color: 'var(--text-dim)' }}>{new Date(f.createdAt).toLocaleDateString()}</p>
                                        </div>
                                    </div>
                                    <div className="stars" style={{ fontSize: '0.9rem' }}>
                                        {'★'.repeat(f.rating)}{'☆'.repeat(5 - f.rating)}
                                    </div>
                                </div>
                                <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem', lineHeight: 1.6, paddingLeft: 48 }}>
                                    {f.comment}
                                </p>
                            </div>
                        ))}
                    </div>
                )}
            </div>
        </div>
    );
};

export default DoctorDetail;
