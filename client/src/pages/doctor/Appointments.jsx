import { useEffect, useState } from 'react';
import API from '../../services/api';
import toast from 'react-hot-toast';
import { generatePrescriptionPDF } from '../../utils/pdfGenerator';
import VitalsCharts from '../../components/VitalsCharts';

const DoctorAppointments = () => {
    const [appointments, setAppointments] = useState([]);
    const [loading, setLoading] = useState(true);
    const [filter, setFilter] = useState('all');
    const [rxModal, setRxModal] = useState(null);
    const [vitalsModal, setVitalsModal] = useState(null); // { patientId, patientName, vitals: [] }
    const [recordsModal, setRecordsModal] = useState(null); // { patientId, patientName, records: [] }
    const [rxForm, setRxForm] = useState({ diagnosis: '', notes: '', followUpDate: '', medicines: [{ name: '', dosage: '', duration: '', instructions: '' }] });

    const load = async () => { try { const { data } = await API.get('/appointments/doctor'); setAppointments(data.appointments); } catch { } finally { setLoading(false); } };
    useEffect(() => { load(); }, []);

    const updateStatus = async (id, status) => {
        try { await API.put(`/appointments/${id}/status`, { status }); toast.success(`Appointment ${status}`); load(); }
        catch { toast.error('Failed'); }
    };

    const submitRx = async () => {
        if (!rxForm.diagnosis) return toast.error('Diagnosis is required');
        try {
            const { data } = await API.post('/prescriptions', { appointmentId: rxModal, ...rxForm });
            toast.success('Prescription added!');
            if (data.prescription) generatePrescriptionPDF(data.prescription);
            setRxModal(null); load();
        } catch { toast.error('Failed to add prescription'); }
    };

    const openVitalsModal = async (patientId, patientName) => {
        try {
            const { data } = await API.get(`/vitals/patient/${patientId}`);
            setVitalsModal({ patientId, patientName, vitals: data.vitals });
        } catch {
            toast.error('Failed to load patient vitals');
        }
    };

    const addMed = () => setRxForm({ ...rxForm, medicines: [...rxForm.medicines, { name: '', dosage: '', duration: '', instructions: '' }] });

    const openRecordsModal = async (patientId, patientName) => {
        try {
            const { data } = await API.get(`/records/patient/${patientId}`);
            setRecordsModal({ patientId, patientName, records: data.records });
        } catch {
            toast.error('Failed to load patient records');
        }
    };
    const updateMed = (i, field, value) => { const m = [...rxForm.medicines]; m[i][field] = value; setRxForm({ ...rxForm, medicines: m }); };

    const filtered = filter === 'all' ? appointments : appointments.filter(a => a.status === filter);
    const tabs = ['all', 'pending', 'approved', 'completed'];

    return (
        <div>
            <div className="page-header">
                <h1 style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                    <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><path d="M16 4h2a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h2" /><rect x="8" y="2" width="8" height="4" rx="1" ry="1" /><path d="M12 11h4M12 16h4M8 11h.01M8 16h.01" /></svg>
                    Patient Appointments
                </h1>
            </div>
            <div className="tabs">{tabs.map(t => <button key={t} className={`tab${filter === t ? ' active' : ''}`} onClick={() => setFilter(t)}>{t.charAt(0).toUpperCase() + t.slice(1)} ({t === 'all' ? appointments.length : appointments.filter(a => a.status === t).length})</button>)}</div>

            {loading ? <div style={{ textAlign: 'center', padding: 60 }}><span className="spinner" /></div> :
                filtered.length === 0 ? <div className="empty-state">
                    <div style={{ color: 'var(--text-dim)', marginBottom: 12 }}>
                        <svg width="60" height="60" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"><path d="M22 13V6a2 2 0 0 0-2-2H4a2 2 0 0 0-2 2v12a2 2 0 0 0 2 2h9" /><path d="m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7" /><path d="M19 16v6" /><path d="M16 19h6" /></svg>
                    </div>
                    <p>No appointments found</p>
                </div> :
                    <div className="table-wrap">
                        <table>
                            <thead><tr><th>Patient</th><th>Date & Time</th><th>Symptoms</th><th>Status</th><th>Payment</th><th>Actions</th></tr></thead>
                            <tbody>
                                {filtered.map(a => (
                                    <tr key={a._id}>
                                        <td>
                                            <div style={{ fontWeight: 600 }}>{a.patientId?.name}</div>
                                            <div style={{ color: 'var(--text-muted)', fontSize: '0.8rem' }}>{a.patientId?.email}</div>
                                        </td>
                                        <td><div>{a.date}</div><div style={{ color: 'var(--text-muted)', fontSize: '0.82rem' }}>{a.time}</div></td>
                                        <td style={{ color: 'var(--text-muted)', fontSize: '0.85rem' }}>{a.symptoms || '—'}</td>
                                        <td><span className={`badge badge-${a.status}`}>{a.status}</span></td>
                                        <td><span className={`badge badge-${a.paymentStatus}`}>{a.paymentStatus}</span></td>
                                        <td>
                                            <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
                                                {a.status === 'pending' && <>
                                                    <button className="btn btn-success btn-sm" onClick={() => updateStatus(a._id, 'approved')} style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
                                                        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round"><polyline points="20 6 9 17 4 12" /></svg>
                                                        Approve
                                                    </button>
                                                    <button className="btn btn-danger btn-sm" onClick={() => updateStatus(a._id, 'rejected')} style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
                                                        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round"><line x1="18" y1="6" x2="6" y2="18" /><line x1="6" y1="6" x2="18" y2="18" /></svg>
                                                        Reject
                                                    </button>
                                                </>}
                                                {a.status === 'approved' && (
                                                    <div style={{ display: 'flex', gap: 6 }}>
                                                        <button className="btn btn-info btn-sm" onClick={() => openVitalsModal(a.patientId?._id, a.patientId?.name)} style={{ display: 'flex', alignItems: 'center', gap: 4, color: '#fff' }}>
                                                            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><polyline points="22 12 18 12 15 21 9 3 6 12 2 12" /></svg>
                                                            Vitals
                                                        </button>
                                                        <button className="btn btn-primary btn-sm" onClick={() => setRxModal(a._id)} style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
                                                            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><path d="m10.5 20.5 10-10a4.95 4.95 0 1 0-7-7l-10 10a4.95 4.95 0 1 0 7 7Z" /><path d="m8.5 8.5 7 7" /></svg>
                                                            Prescription
                                                        </button>
                                                        <button className="btn btn-success btn-sm" onClick={() => window.open(`/video-call/${a._id}`, '_blank')} style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
                                                            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><path d="m22 8-6 4 6 4V8Z" /><rect x="2" y="6" width="14" height="12" rx="2" ry="2" /></svg>
                                                            Video
                                                        </button>
                                                        <button className="btn btn-warning btn-sm" onClick={() => openRecordsModal(a.patientId?._id, a.patientId?.name)} style={{ display: 'flex', alignItems: 'center', gap: 4, color: '#fff' }}>
                                                            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><path d="M4 20h16a2 2 0 0 0 2-2V8a2 2 0 0 0-2-2h-7.93a2 2 0 0 1-1.66-.9l-.82-1.2A2 2 0 0 0 7.93 3H4a2 2 0 0 0-2 2v13c0 1.1.9 2 2 2Z" /></svg>
                                                            Records
                                                        </button>
                                                        <button className="btn btn-outline btn-sm" onClick={() => window.location.href = `/doctor/messages?contact=${a.patientId?._id}`}>Chat</button>
                                                    </div>
                                                )}
                                                {a.status === 'completed' && <span style={{ color: 'var(--primary)', fontSize: '0.82rem', fontWeight: 600, display: 'flex', alignItems: 'center', gap: 4 }}>
                                                    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round"><polyline points="20 6 9 17 4 12" /></svg>
                                                    Completed
                                                </span>}
                                            </div>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
            }

            {/* Vitals Modal */}
            {vitalsModal && (
                <div className="modal-overlay" onClick={() => setVitalsModal(null)}>
                    <div className="modal" style={{ maxWidth: '900px' }} onClick={e => e.stopPropagation()}>
                        <div className="modal-header">
                            <h2 style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                                <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><polyline points="22 12 18 12 15 21 9 3 6 12 2 12" /></svg>
                                Health Trends: {vitalsModal.patientName}
                            </h2>
                            <button onClick={() => setVitalsModal(null)} style={{ background: 'none', color: 'var(--text-muted)', fontSize: '1.2rem' }}>
                                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><line x1="18" y1="6" x2="6" y2="18" /><line x1="6" y1="6" x2="18" y2="18" /></svg>
                            </button>
                        </div>
                        <div style={{ padding: '10px 0' }}>
                            {vitalsModal.vitals.length > 0 ? (
                                <VitalsCharts vitals={vitalsModal.vitals} />
                            ) : (
                                <p style={{ textAlign: 'center', padding: 40, color: 'var(--text-dim)' }}>This patient hasn't logged any vitals yet.</p>
                            )}
                        </div>
                        <div style={{ marginTop: 20, display: 'flex', justifyContent: 'flex-end' }}>
                            <button className="btn btn-primary" onClick={() => setVitalsModal(null)}>Close</button>
                        </div>
                    </div>
                </div>
            )}

            {/* Prescription Modal */}
            {rxModal && (
                <div className="modal-overlay" onClick={() => setRxModal(null)}>
                    <div className="modal" onClick={e => e.stopPropagation()}>
                        <div className="modal-header">
                            <h2 style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                                <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><path d="m10.5 20.5 10-10a4.95 4.95 0 1 0-7-7l-10 10a4.95 4.95 0 1 0 7 7Z" /><path d="m8.5 8.5 7 7" /></svg>
                                Add Prescription
                            </h2>
                            <button onClick={() => setRxModal(null)} style={{ background: 'none', color: 'var(--text-muted)', fontSize: '1.2rem' }}>
                                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><line x1="18" y1="6" x2="6" y2="18" /><line x1="6" y1="6" x2="18" y2="18" /></svg>
                            </button>
                        </div>
                        <div className="form-group"><label>Diagnosis *</label><input className="form-control" placeholder="Enter diagnosis..." value={rxForm.diagnosis} onChange={e => setRxForm({ ...rxForm, diagnosis: e.target.value })} /></div>
                        <div className="form-group"><label>Notes</label><textarea className="form-control" rows={3} placeholder="Additional notes..." value={rxForm.notes} onChange={e => setRxForm({ ...rxForm, notes: e.target.value })} /></div>
                        <div className="form-group"><label>Follow-up Date</label><input className="form-control" type="date" value={rxForm.followUpDate} onChange={e => setRxForm({ ...rxForm, followUpDate: e.target.value })} /></div>
                        <div style={{ marginBottom: 14 }}>
                            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 10 }}><label style={{ fontSize: '0.85rem', fontWeight: 500, color: 'var(--text-muted)' }}>Medicines</label><button className="btn btn-outline btn-sm" onClick={addMed}>+ Add</button></div>
                            {rxForm.medicines.map((m, i) => (
                                <div key={i} style={{ background: 'var(--bg)', padding: '12px', borderRadius: 8, marginBottom: 8, border: '1px solid var(--border)' }}>
                                    <div className="grid-2" style={{ marginBottom: 8 }}>
                                        <input className="form-control" placeholder="Medicine name" value={m.name} onChange={e => updateMed(i, 'name', e.target.value)} />
                                        <input className="form-control" placeholder="Dosage (e.g. 500mg)" value={m.dosage} onChange={e => updateMed(i, 'dosage', e.target.value)} />
                                    </div>
                                    <div className="grid-2">
                                        <input className="form-control" placeholder="Duration (e.g. 7 days)" value={m.duration} onChange={e => updateMed(i, 'duration', e.target.value)} />
                                        <input className="form-control" placeholder="Instructions (optional)" value={m.instructions} onChange={e => updateMed(i, 'instructions', e.target.value)} />
                                    </div>
                                </div>
                            ))}
                        </div>
                        <div style={{ display: 'flex', gap: 12 }}>
                            <button className="btn btn-outline" onClick={() => setRxModal(null)}>Cancel</button>
                            <button className="btn btn-primary" onClick={submitRx} style={{ flex: 1 }}>Save Prescription</button>
                        </div>
                    </div>
                </div>
            )}

            {/* Records Modal */}
            {recordsModal && (
                <div className="modal-overlay" onClick={() => setRecordsModal(null)}>
                    <div className="modal" style={{ maxWidth: '800px' }} onClick={e => e.stopPropagation()}>
                        <div className="modal-header">
                            <h2 style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                                <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><path d="M4 20h16a2 2 0 0 0 2-2V8a2 2 0 0 0-2-2h-7.93a2 2 0 0 1-1.66-.9l-.82-1.2A2 2 0 0 0 7.93 3H4a2 2 0 0 0-2 2v13c0 1.1.9 2 2 2Z" /></svg>
                                Medical Records: {recordsModal.patientName}
                            </h2>
                            <button onClick={() => setRecordsModal(null)} style={{ background: 'none', color: 'var(--text-muted)', fontSize: '1.2rem' }}>
                                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><line x1="18" y1="6" x2="6" y2="18" /><line x1="6" y1="6" x2="18" y2="18" /></svg>
                            </button>
                        </div>
                        <div style={{ maxHeight: '400px', overflowY: 'auto', padding: '10px 0' }}>
                            {recordsModal.records.length > 0 ? (
                                <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                                    {recordsModal.records.map(r => (
                                        <div key={r._id} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: 15, background: 'var(--bg)', borderRadius: 12, border: '1px solid var(--border)' }}>
                                            <div>
                                                <p style={{ fontWeight: 700, margin: 0 }}>{r.title}</p>
                                                <p style={{ fontSize: '0.8rem', color: 'var(--text-muted)', margin: '4px 0 0 0' }}>{r.category} · {new Date(r.date).toLocaleDateString()}</p>
                                            </div>
                                            <button className="btn btn-outline btn-sm" onClick={() => window.open(`${API.defaults.baseURL.replace('/api', '')}${r.fileUrl}`, '_blank')}>View</button>
                                        </div>
                                    ))}
                                </div>
                            ) : (
                                <p style={{ textAlign: 'center', padding: 40, color: 'var(--text-dim)' }}>No medical records uploaded by this patient.</p>
                            )}
                        </div>
                        <div style={{ marginTop: 20, display: 'flex', justifyContent: 'flex-end' }}>
                            <button className="btn btn-primary" onClick={() => setRecordsModal(null)}>Close</button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};

export default DoctorAppointments;
