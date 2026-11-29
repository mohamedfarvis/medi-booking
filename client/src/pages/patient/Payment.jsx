import { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import API from '../../services/api';
import toast from 'react-hot-toast';

const PaymentPage = () => {
    const { id } = useParams();
    const navigate = useNavigate();
    const [appointment, setAppointment] = useState(null);
    const [method, setMethod] = useState('card');
    const [loading, setLoading] = useState(false);
    const [paid, setPaid] = useState(false);

    useEffect(() => {
        API.get('/appointments/patient').then(r => {
            const appt = r.data.appointments?.find(a => a._id === id);
            setAppointment(appt);
            if (appt?.paymentStatus === 'paid') setPaid(true);
        });
    }, [id]);

    const handlePay = async () => {
        setLoading(true);
        try {
            await API.post(`/appointments/${id}/pay`, { paymentMethod: method });
            toast.success('Payment successful! 🎉');
            setPaid(true);
        } catch (err) {
            toast.error(err.response?.data?.message || 'Payment failed');
        } finally { setLoading(false); }
    };

    if (!appointment) return <div style={{ textAlign: 'center', padding: 80 }}><span className="spinner" style={{ width: 40, height: 40 }} /></div>;

    return (
        <div style={{ maxWidth: 560, margin: '0 auto' }}>
            <button onClick={() => navigate('/patient/appointments')} className="btn btn-outline btn-sm" style={{ marginBottom: 20, display: 'flex', alignItems: 'center', gap: 6 }}>
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><line x1="19" y1="12" x2="5" y2="12" /><polyline points="12 19 5 12 12 5" /></svg>
                Back to Appointments
            </button>
            <div className="page-header">
                <h1 style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                    <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><rect x="2" y="5" width="20" height="14" rx="2" /><line x1="2" y1="10" x2="22" y2="10" /></svg>
                    Payment
                </h1>
            </div>

            {paid ? (
                <div className="card" style={{ textAlign: 'center', padding: '40px' }}>
                    <div style={{ color: 'var(--accent)', marginBottom: 16 }}>
                        <svg width="64" height="64" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M22 11.08V12a10 10 0 1 1-5.93-9.14" /><polyline points="22 4 12 14.01 9 11.01" /></svg>
                    </div>
                    <h2 style={{ fontFamily: 'Outfit', fontSize: '1.5rem', fontWeight: 700, marginBottom: 8, color: 'var(--accent)' }}>Payment Successful!</h2>
                    <p style={{ color: 'var(--text-muted)', marginBottom: 24 }}>Your appointment is confirmed.</p>
                    <div style={{ display: 'flex', gap: 12, justifyContent: 'center' }}>
                        <button className="btn btn-outline" onClick={() => navigate('/patient/appointments')}>My Appointments</button>
                        <button className="btn btn-primary" onClick={() => navigate('/patient/prescriptions')}>View Prescriptions</button>
                    </div>
                </div>
            ) : (
                <div className="card">
                    <h3 style={{ fontWeight: 700, marginBottom: 20 }}>Order Summary</h3>
                    <div style={{ background: 'var(--bg)', borderRadius: 10, padding: '16px', marginBottom: 24, border: '1px solid var(--border)' }}>
                        {[
                            { label: 'Doctor', value: appointment.doctorId?.userId?.name || 'Doctor' },
                            { label: 'Specialization', value: appointment.doctorId?.specialization || '—' },
                            { label: 'Date & Time', value: `${appointment.date} at ${appointment.time}` },
                            { label: 'Consultation Fee', value: `LKR ${appointment.doctorId?.fees?.toLocaleString() || '—'}`, highlight: true },
                        ].map(item => (
                            <div key={item.label} style={{ display: 'flex', justifyContent: 'space-between', padding: '10px 0', borderBottom: '1px solid var(--border)' }}>
                                <span style={{ color: 'var(--text-muted)', fontSize: '0.88rem' }}>{item.label}</span>
                                <span style={{ fontWeight: 700, color: item.highlight ? 'var(--accent)' : 'var(--text)', fontSize: '0.9rem' }}>{item.value}</span>
                            </div>
                        ))}
                    </div>

                    <div className="form-group">
                        <label>Payment Method</label>
                        <div style={{ display: 'flex', gap: 12 }}>
                            {[['card', <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" style={{ marginRight: 6 }}><rect x="2" y="5" width="20" height="14" rx="2" /><line x1="2" y1="10" x2="22" y2="10" /></svg>, 'Card'],
                            ['online', <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" style={{ marginRight: 6 }}><circle cx="12" cy="12" r="10" /><line x1="2" y1="12" x2="22" y2="12" /><path d="M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z" /></svg>, 'Online'],
                            ['cash', <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" style={{ marginRight: 6 }}><rect x="2" y="6" width="20" height="12" rx="2" /><circle cx="12" cy="12" r="2" /><path d="M6 12h.01M18 12h.01" /></svg>, 'Cash']].map(([val, icon, label]) => (
                                <button key={val} className={`day-btn${method === val ? ' active' : ''}`} onClick={() => setMethod(val)} style={{ flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                                    {icon} {label}
                                </button>
                            ))}
                        </div>
                    </div>

                    {method === 'card' && (
                        <div>
                            <div className="form-group">
                                <label>Card Number</label>
                                <input className="form-control" placeholder="4242 4242 4242 4242" maxLength={19} onChange={e => { const v = e.target.value.replace(/\D/g, '').replace(/(.{4})/g, '$1 ').trim(); e.target.value = v; }} />
                            </div>
                            <div className="grid-2">
                                <div className="form-group"><label>Expiry</label><input className="form-control" placeholder="MM/YY" /></div>
                                <div className="form-group"><label>CVV</label><input className="form-control" placeholder="•••" maxLength={3} /></div>
                            </div>
                        </div>
                    )}

                    <button className="btn btn-primary btn-lg" onClick={handlePay} disabled={loading} style={{ width: '100%', marginTop: 8 }}>
                        {loading ? <><span className="spinner" />Processing...</> : `Pay LKR ${appointment.doctorId?.fees?.toLocaleString() || '—'}`}
                    </button>
                    <p style={{ textAlign: 'center', color: 'var(--text-dim)', fontSize: '0.78rem', marginTop: 10, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 6 }}>
                        <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round"><rect x="3" y="11" width="18" height="11" rx="2" /><path d="M7 11V7a5 5 0 0 1 10 0v4" /></svg>
                        Secured with 256-bit SSL encryption
                    </p>
                </div>
            )}
        </div>
    );
};

export default PaymentPage;
