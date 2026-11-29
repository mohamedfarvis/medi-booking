import { useEffect, useState } from 'react';
import API from '../../services/api';
import toast from 'react-hot-toast';

const DAYS = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];
const TIMES = ['08:00', '08:30', '09:00', '09:30', '10:00', '10:30', '11:00', '11:30', '12:00', '12:30', '14:00', '14:30', '15:00', '15:30', '16:00', '16:30', '17:00', '17:30'];

const ManageSlots = () => {
    const [slots, setSlots] = useState([]);
    const [selectedDay, setSelectedDay] = useState('Monday');
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);

    useEffect(() => {
        API.get('/doctors/me').then(r => setSlots(r.data.doctor?.availableSlots || [])).catch(() => { }).finally(() => setLoading(false));
    }, []);

    const toggleSlot = (day, time) => {
        const exists = slots.find(s => s.day === day && s.startTime === time);
        if (exists) {
            setSlots(slots.filter(s => !(s.day === day && s.startTime === time)));
        } else {
            const [h, m] = time.split(':');
            const endMin = parseInt(m) + 30;
            const endTime = `${h.padStart(2, '0')}:${String(endMin % 60).padStart(2, '0')}`;
            setSlots([...slots, { day, startTime: time, endTime, isBooked: false }]);
        }
    };

    const save = async () => {
        setSaving(true);
        try { await API.put('/doctors/slots', { slots }); toast.success('Slots updated!'); }
        catch { toast.error('Failed to save'); } finally { setSaving(false); }
    };

    const daySlots = slots.filter(s => s.day === selectedDay);

    return (
        <div>
            <div className="page-header">
                <h1 style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                    <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="10" /><polyline points="12 6 12 12 16 14" /></svg>
                    Manage Available Slots
                </h1>
                <button className="btn btn-primary" onClick={save} disabled={saving}>{saving ? <><span className="spinner" />Saving...</> : 'Save Slots'}</button>
            </div>

            {loading ? <div style={{ textAlign: 'center', padding: 60 }}><span className="spinner" /></div> : (
                <div className="card">
                    <div style={{ marginBottom: 20 }}>
                        <p style={{ fontWeight: 600, marginBottom: 12, color: 'var(--text-muted)', fontSize: '0.85rem' }}>SELECT DAY</p>
                        <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                            {DAYS.map(d => (
                                <button key={d} className={`day-btn${selectedDay === d ? ' active' : ''}`} onClick={() => setSelectedDay(d)}>
                                    {d.slice(0, 3)}
                                    {slots.filter(s => s.day === d).length > 0 && <span style={{ marginLeft: 4, background: 'var(--primary)', color: '#fff', borderRadius: '50%', width: 16, height: 16, display: 'inline-flex', alignItems: 'center', justifyContent: 'center', fontSize: '0.65rem' }}>{slots.filter(s => s.day === d).length}</span>}
                                </button>
                            ))}
                        </div>
                    </div>

                    <div style={{ borderTop: '1px solid var(--border)', paddingTop: 20 }}>
                        <p style={{ fontWeight: 600, marginBottom: 16, color: 'var(--text-muted)', fontSize: '0.85rem' }}>AVAILABLE TIME SLOTS FOR {selectedDay.toUpperCase()}</p>
                        <p style={{ color: 'var(--text-dim)', fontSize: '0.82rem', marginBottom: 16 }}>Click to toggle slots on/off. Blue = selected</p>
                        <div className="slot-grid">
                            {TIMES.map(t => {
                                const isSelected = slots.some(s => s.day === selectedDay && s.startTime === t);
                                const isBooked = slots.some(s => s.day === selectedDay && s.startTime === t && s.isBooked);
                                return (
                                    <button key={t} className={`slot-btn${isBooked ? ' booked' : isSelected ? ' selected' : ''}`} disabled={isBooked} onClick={() => toggleSlot(selectedDay, t)}>
                                        {t}
                                        {isBooked && (
                                            <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" style={{ marginLeft: 4 }}><rect x="3" y="11" width="18" height="11" rx="2" /><path d="M7 11V7a5 5 0 0 1 10 0v4" /></svg>
                                        )}
                                    </button>
                                );
                            })}
                        </div>
                    </div>

                    <div style={{ marginTop: 24, borderTop: '1px solid var(--border)', paddingTop: 16 }}>
                        <p style={{ fontWeight: 600, marginBottom: 12, color: 'var(--text-muted)', fontSize: '0.82rem' }}>SELECTED SLOTS SUMMARY</p>
                        <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                            {DAYS.map(d => {
                                const count = slots.filter(s => s.day === d).length;
                                return count > 0 ? (
                                    <div key={d} style={{ padding: '6px 12px', background: 'rgba(14,165,233,0.1)', border: '1px solid rgba(14,165,233,0.3)', borderRadius: 20, fontSize: '0.8rem', color: 'var(--primary)' }}>
                                        {d}: {count} slots
                                    </div>
                                ) : null;
                            })}
                            {slots.length === 0 && <p style={{ color: 'var(--text-dim)', fontSize: '0.85rem' }}>No slots selected yet</p>}
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};

export default ManageSlots;
