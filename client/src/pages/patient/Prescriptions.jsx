import { useState, useEffect } from 'react';
import API from '../../services/api';
import { useNavigate } from 'react-router-dom';
import { generatePrescriptionPDF } from '../../utils/pdfGenerator';

const PatientPrescriptions = () => {
    const [prescriptions, setPrescriptions] = useState([]);
    const [loading, setLoading] = useState(true);
    const navigate = useNavigate();

    useEffect(() => {
        API.get('/prescriptions/patient').then(r => setPrescriptions(r.data.prescriptions)).catch(() => { }).finally(() => setLoading(false));
    }, []);

    const downloadPDF = (rx) => {
        generatePrescriptionPDF(rx);
    };

    return (
        <div>
            <div className="page-header">
                <h1 style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                    <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><path d="m10.5 20.5 10-10a4.95 4.95 0 1 0-7-7l-10 10a4.95 4.95 0 1 0 7 7Z" /><path d="m8.5 8.5 7 7" /></svg>
                    My Prescriptions
                </h1>
            </div>
            {loading ? <div style={{ textAlign: 'center', padding: 60 }}><span className="spinner" /></div> :
                prescriptions.length === 0 ? <div className="empty-state">
                    <div style={{ color: 'var(--text-dim)', marginBottom: 12 }}>
                        <svg width="60" height="60" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"><path d="m10.5 20.5 10-10a4.95 4.95 0 1 0-7-7l-10 10a4.95 4.95 0 1 0 7 7Z" /><path d="m8.5 8.5 7 7" /></svg>
                    </div>
                    <p>No prescriptions found</p>
                </div> :
                    prescriptions.map(rx => (
                        <div key={rx._id} className="rx-card" style={{ marginBottom: 16 }}>
                            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 16 }}>
                                <div>
                                    <h4>Prescription</h4>
                                    <p style={{ fontWeight: 700, fontSize: '1rem', color: 'var(--text)' }}>{rx.diagnosis}</p>
                                    <p style={{ color: 'var(--text-muted)', fontSize: '0.82rem' }}>Dr. {rx.doctorId?.userId?.name} · {rx.appointmentId?.date}</p>
                                </div>
                                <div style={{ display: 'flex', gap: 8 }}>
                                    <button className="btn btn-primary btn-sm" onClick={() => navigate('/patient/medicine-shop')}>
                                        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" style={{ marginRight: 4 }}><path d="M6 2 3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4Z" /><path d="M3 6h18" /><path d="M16 10a4 4 0 0 1-8 0" /></svg>
                                        Order
                                    </button>
                                    <button className="btn btn-secondary btn-sm" onClick={() => downloadPDF(rx)}>
                                        <svg width="14" height="14" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 10v6m0 0l-3-3m3 3l3-3m2 8H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" /></svg>
                                        PDF
                                    </button>
                                </div>
                            </div>
                            {rx.medicines?.length > 0 && (
                                <div>
                                    <p style={{ fontSize: '0.8rem', fontWeight: 600, color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.05em', marginBottom: 8 }}>Medicines</p>
                                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(220px,1fr))', gap: 10 }}>
                                        {rx.medicines.map((m, i) => (
                                            <div key={i} style={{ background: 'var(--bg)', padding: '10px 14px', borderRadius: 8, border: '1px solid var(--border)' }}>
                                                <p style={{ fontWeight: 700, fontSize: '0.9rem' }}>{m.name}</p>
                                                <p style={{ color: 'var(--text-muted)', fontSize: '0.8rem' }}>{m.dosage} · {m.duration}</p>
                                                {m.instructions && (
                                                    <p style={{ color: 'var(--text-dim)', fontSize: '0.78rem', marginTop: 4, display: 'flex', alignItems: 'center', gap: 4 }}>
                                                        <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="10" /><line x1="12" y1="16" x2="12" y2="12" /><line x1="12" y1="8" x2="12.01" y2="8" /></svg>
                                                        {m.instructions}
                                                    </p>
                                                )}
                                            </div>
                                        ))}
                                    </div>
                                </div>
                            )}
                            {rx.notes && (
                                <p style={{ color: 'var(--text-muted)', fontSize: '0.85rem', marginTop: 12, padding: '10px', background: 'var(--bg)', borderRadius: 8, display: 'flex', alignItems: 'flex-start', gap: 8 }}>
                                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" style={{ marginTop: 2 }}><path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7" /><path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z" /></svg>
                                    {rx.notes}
                                </p>
                            )}
                            {rx.followUpDate && (
                                <p style={{ color: 'var(--warning)', fontSize: '0.82rem', marginTop: 10, display: 'flex', alignItems: 'center', gap: 6 }}>
                                    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><rect x="3" y="4" width="18" height="18" rx="2" /><path d="M16 2v4M8 2v4M3 10h18" /></svg>
                                    Follow-up: {rx.followUpDate}
                                </p>
                            )}
                        </div>
                    ))
            }
        </div>
    );
};

export default PatientPrescriptions;
