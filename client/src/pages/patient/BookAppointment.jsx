import { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import API from '../../services/api';
import toast from 'react-hot-toast';

// Parse date string safely in local timezone (avoids UTC offset shifting day)
const getDayName = (dateStr) => {
    if (!dateStr) return '';
    try {
        const [y, m, d] = dateStr.split('-').map(Number);
        const date = new Date(y, m - 1, d);
        return date.toLocaleDateString('en-US', { weekday: 'long' });
    } catch (e) {
        return '';
    }
};

const BookAppointment = () => {
    const { id } = useParams();
    const navigate = useNavigate();
    const [doctor, setDoctor] = useState(null);
    const [loadingDoctor, setLoadingDoctor] = useState(true);
    const [form, setForm] = useState({ date: '', time: '', symptoms: '' });
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');

    useEffect(() => {
        const loadDoctor = async () => {
            try {
                const { data } = await API.get(`/doctors/${id}`);
                setDoctor(data.doctor);
            } catch (err) {
                toast.error('Could not load doctor details');
                console.error('Doctor load error:', err);
            } finally {
                setLoadingDoctor(false);
            }
        };
        loadDoctor();
    }, [id]);

    const handleSlotClick = (startTime) => {
        console.log('Slot selected:', startTime);
        setForm(prev => ({ ...prev, time: startTime }));
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError('');

        if (!form.date) return toast.error('Please select a date');
        if (!form.time) return toast.error('Please select a time slot');

        setLoading(true);
        try {
            const { data } = await API.post('/appointments', {
                doctorId: id,
                date: form.date,
                time: form.time,
                symptoms: form.symptoms,
            });
            toast.success('Appointment booked successfully! 🎉');
            navigate(`/patient/pay/${data.appointment._id}`);
        } catch (err) {
            const msg = err.response?.data?.message || 'Booking failed. Please try again.';
            setError(msg);
            toast.error(msg);
            console.error('Booking submit error:', err);
        } finally {
            setLoading(false);
        }
    };

    if (loadingDoctor) return (
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', height: '60vh', flexDirection: 'column', gap: 16 }}>
            <span className="spinner" style={{ width: 36, height: 36, borderWidth: 3 }} />
            <p style={{ color: 'var(--text-muted)' }}>Loading doctor profile...</p>
        </div>
    );

    if (!doctor) return (
        <div className="empty-state">
            <div style={{ color: 'var(--danger)', marginBottom: 12 }}>
                <svg width="64" height="64" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="10" /><line x1="15" y1="9" x2="9" y2="15" /><line x1="9" y1="9" x2="15" y2="15" /></svg>
            </div>
            <p>Doctor not found.</p>
            <button className="btn btn-primary" style={{ marginTop: 16 }} onClick={() => navigate('/patient/doctors')}>Go Back</button>
        </div>
    );

    const selectedDayName = getDayName(form.date);
    const allDaySlots = form.date
        ? (doctor.availableSlots?.filter(s => s.day === selectedDayName) || [])
        : [];

    const today = new Date();
    const minDate = `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, '0')}-${String(today.getDate()).padStart(2, '0')}`;

    return (
        <div className="book-appointment-page">
            <button onClick={() => navigate(-1)} className="btn btn-outline btn-sm" style={{ marginBottom: 20, display: 'flex', alignItems: 'center', gap: 6 }}>
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><line x1="19" y1="12" x2="5" y2="12" /><polyline points="12 19 5 12 12 5" /></svg>
                Back
            </button>
            <div className="page-header">
                <h1 style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                    <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><rect x="3" y="4" width="18" height="18" rx="2" /><path d="M16 2v4M8 2v4M3 10h18" /></svg>
                    Confirm Your Appointment
                </h1>
            </div>

            {error && (
                <div className="alert alert-error" style={{ marginBottom: 20 }}>
                    <svg width="16" height="16" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth="2"><circle cx="12" cy="12" r="10" /><line x1="12" y1="8" x2="12" y2="12" /><line x1="12" y1="16" x2="12.01" y2="16" /></svg>
                    {error}
                </div>
            )}

            <div className="grid-2">
                <form onSubmit={handleSubmit}>
                    <div className="card">
                        <div style={{ display: 'flex', gap: 14, alignItems: 'center', marginBottom: 22, padding: 14, background: 'var(--primary-xlight)', borderRadius: 10, border: '1px solid var(--primary-light)' }}>
                            <div style={{ width: 48, height: 48, borderRadius: '50%', background: 'var(--primary)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 700, color: '#fff', fontSize: '1rem', flexShrink: 0 }}>
                                {doctor.userId?.name?.split(' ').map(n => n[0]).join('').slice(0, 2).toUpperCase()}
                            </div>
                            <div>
                                <p style={{ fontWeight: 700, color: 'var(--text)' }}>{doctor.userId?.name}</p>
                                <p style={{ color: 'var(--primary)', fontSize: '0.85rem', fontWeight: 600 }}>{doctor.specialization}</p>
                                <p style={{ color: 'var(--text-muted)', fontSize: '0.78rem' }}>{doctor.hospitalName}</p>
                            </div>
                        </div>

                        <div className="form-group">
                            <label>Appointment Date *</label>
                            <input
                                className="form-control" type="date"
                                value={form.date} min={minDate}
                                onChange={e => {
                                    console.log('Date changed:', e.target.value);
                                    setForm({ ...form, date: e.target.value, time: '' });
                                }}
                                required
                            />
                            {form.date && <p style={{ fontSize: '0.8rem', color: 'var(--text-dim)', marginTop: 6 }}>Day: <strong>{selectedDayName}</strong></p>}
                        </div>

                        {form.date && (
                            <div className="form-group">
                                <label>Available Time Slots for {selectedDayName}</label>
                                {allDaySlots.length === 0 ? (
                                    <div style={{ padding: '12px', background: '#fffbeb', borderRadius: 8, border: '1px solid #fde68a', color: '#92400e', fontSize: '0.85rem' }}>
                                        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                                            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" style={{ flexShrink: 0 }}><path d="m21.73 18-8-14a2 2 0 0 0-3.48 0l-8 14A2 2 0 0 0 4 21h16a2 2 0 0 0 1.73-3Z" /><line x1="12" y1="9" x2="12" y2="13" /><line x1="12" y1="17" x2="12.01" y2="17" /></svg>
                                            <span>Dr. {doctor.userId?.name?.split(' ')[1] || doctor.userId?.name} has no slots set for {selectedDayName}s.</span>
                                        </div>
                                    </div>
                                ) : (
                                    <div className="slot-grid">
                                        {allDaySlots.map((s, i) => (
                                            <button
                                                key={`${s.day}-${s.startTime}-${i}`}
                                                type="button"
                                                className={`slot-btn${s.isBooked ? ' booked' : form.time === s.startTime ? ' selected' : ''}`}
                                                disabled={s.isBooked}
                                                onClick={() => handleSlotClick(s.startTime)}
                                            >
                                                {s.startTime}
                                                {s.isBooked && <span style={{ display: 'block', fontSize: '0.6rem', opacity: 0.8 }}>Full</span>}
                                            </button>
                                        ))}
                                    </div>
                                )}
                            </div>
                        )}

                        <div className="form-group">
                            <label>Reason for Visit</label>
                            <textarea
                                className="form-control" placeholder="Briefly describe your symptoms..."
                                rows={3} value={form.symptoms}
                                onChange={e => setForm({ ...form, symptoms: e.target.value })}
                            />
                        </div>

                        <button
                            className="btn btn-primary btn-lg" type="submit"
                            disabled={loading || !form.date || !form.time}
                            style={{ width: '100%', justifyContent: 'center', marginTop: 10 }}
                        >
                            {loading
                                ? <><span className="spinner" style={{ borderTopColor: '#fff' }} /> Processing...</>
                                : form.time
                                    ? `Confirm Booking for ${form.time} →`
                                    : 'Select a time slot above'
                            }
                        </button>
                    </div>
                </form>

                <div>
                    <div className="card" style={{ position: 'sticky', top: 20 }}>
                        <h3 style={{ fontWeight: 700, marginBottom: 18, fontSize: '1rem' }}>Booking Summary</h3>
                        <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
                            {[
                                { label: 'Consultant', value: doctor.userId?.name },
                                { label: 'Specialty', value: doctor.specialization },
                                { label: 'Location', value: doctor.hospitalName },
                                { label: 'Date', value: form.date ? `${form.date} (${selectedDayName})` : 'Not selected' },
                                { label: 'Time Slot', value: form.time ? form.time : 'Not selected', highlight: !!form.time },
                                { label: 'Total Fee', value: `LKR ${doctor.fees?.toLocaleString()}`, color: 'var(--primary)' },
                            ].map(item => (
                                <div key={item.label} style={{ display: 'flex', justifyContent: 'space-between', borderBottom: '1px solid var(--border-light)', paddingBottom: 10 }}>
                                    <span style={{ color: 'var(--text-muted)', fontSize: '0.85rem' }}>{item.label}</span>
                                    <span style={{ fontWeight: 600, fontSize: '0.85rem', color: item.color || (item.highlight ? 'var(--text)' : 'var(--text-dim)') }}>
                                        {item.value}
                                    </span>
                                </div>
                            ))}
                        </div>
                    </div>

                    <div className="card" style={{ marginTop: 16, background: 'var(--primary-xlight)', border: '1px solid var(--primary-light)' }}>
                        <p style={{ fontSize: '0.8rem', color: 'var(--primary-dark)', lineHeight: 1.6 }}>
                            <div className="card" style={{ background: '#f8fafc', border: '1px dashed var(--border)', marginTop: 24, padding: '16px 20px', borderRadius: 12, display: 'flex', alignItems: 'flex-start', gap: 12 }}>
                                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" style={{ color: 'var(--primary)', marginTop: 2, flexShrink: 0 }}><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" /></svg>
                                <p style={{ fontSize: '0.85rem', color: 'var(--text-muted)', lineHeight: 1.5 }}>
                                    <strong>Secure Booking:</strong> Your data is encrypted. After confirming, you can pay online to secure your slot instantly.
                                </p>
                            </div>
                        </p>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default BookAppointment;
