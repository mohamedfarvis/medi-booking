import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import API from '../../services/api';

const FindDoctors = () => {
    const [doctors, setDoctors] = useState([]);
    const [filtered, setFiltered] = useState([]);
    const [specs, setSpecs] = useState([]);
    const [search, setSearch] = useState('');
    const [selectedSpec, setSelectedSpec] = useState('');
    const [loading, setLoading] = useState(true);
    const navigate = useNavigate();

    useEffect(() => {
        const load = async () => {
            try {
                const [docRes, specRes] = await Promise.all([API.get('/doctors'), API.get('/doctors/specializations')]);
                setDoctors(docRes.data.doctors);
                setFiltered(docRes.data.doctors);
                setSpecs(specRes.data.specializations);
            } catch (e) { } finally { setLoading(false); }
        };
        load();
    }, []);

    useEffect(() => {
        let res = doctors;
        if (selectedSpec) res = res.filter(d => d.specialization === selectedSpec);
        if (search) res = res.filter(d => d.userId?.name?.toLowerCase().includes(search.toLowerCase()) || d.specialization?.toLowerCase().includes(search.toLowerCase()));
        setFiltered(res);
    }, [search, selectedSpec, doctors]);

    const initials = (name) => name?.split(' ').map(n => n[0]).join('').slice(0, 2).toUpperCase() || 'DR';
    const specColors = ['#0ea5e9', '#6366f1', '#10b981', '#f59e0b', '#ef4444', '#8b5cf6'];

    return (
        <div>
            <div className="page-header">
                <h1 style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                    <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><circle cx="11" cy="11" r="8" /><line x1="21" y1="21" x2="16.65" y2="16.65" /></svg>
                    Find Doctors
                </h1>
                <span style={{ color: 'var(--text-muted)', fontSize: '0.9rem' }}>{filtered.length} doctors found</span>
            </div>

            {/* Search & Filter */}
            <div style={{ display: 'flex', gap: 12, marginBottom: 24, flexWrap: 'wrap' }}>
                <div className="search-bar" style={{ flex: 1, minWidth: 220 }}>
                    <svg width="16" height="16" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" /></svg>
                    <input className="form-control" placeholder="Search by name or specialization..." value={search} onChange={e => setSearch(e.target.value)} />
                </div>
                <select className="form-control" style={{ width: 220 }} value={selectedSpec} onChange={e => setSelectedSpec(e.target.value)}>
                    <option value="">All Specializations</option>
                    {specs.map(s => <option key={s} value={s}>{s}</option>)}
                </select>
                {(search || selectedSpec) && <button className="btn btn-outline btn-sm" onClick={() => { setSearch(''); setSelectedSpec(''); }}>Clear</button>}
            </div>

            {/* Specialization chips */}
            <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginBottom: 24 }}>
                <button className={`day-btn${!selectedSpec ? ' active' : ''}`} onClick={() => setSelectedSpec('')}>All</button>
                {specs.map((s, i) => (
                    <button key={s} className={`day-btn${selectedSpec === s ? ' active' : ''}`} onClick={() => setSelectedSpec(selectedSpec === s ? '' : s)}
                        style={{ borderColor: selectedSpec === s ? specColors[i % 6] : undefined, background: selectedSpec === s ? specColors[i % 6] : undefined }}>
                        {s}
                    </button>
                ))}
            </div>

            {loading ? (
                <div style={{ textAlign: 'center', padding: 60, color: 'var(--text-muted)' }}><span className="spinner" style={{ width: 32, height: 32, borderWidth: 3 }} /></div>
            ) : filtered.length === 0 ? (
                <div className="empty-state">
                    <div style={{ color: 'var(--text-dim)', marginBottom: 12 }}>
                        <svg width="60" height="60" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"><path d="M4.8 2.3A.3.3 0 1 0 5 2H4a2 2 0 0 0-2 2v5a6 6 0 0 0 6 6 6 6 0 0 0 6-6V4a2 2 0 0 0-2-2h-1" /><path d="M8 15v1a6 6 0 0 0 6 6 6 6 0 0 0 6-6v-4" /></svg>
                    </div>
                    <p>No doctors found matching your search</p>
                </div>
            ) : (
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))', gap: 20 }}>
                    {filtered.map((doc, i) => (
                        <div key={doc._id} className="doctor-card" onClick={() => navigate(`/patient/doctors/${doc._id}`)}>
                            <div style={{ display: 'flex', alignItems: 'center', gap: 14, marginBottom: 14 }}>
                                <div className="doctor-avatar" style={{ background: `linear-gradient(135deg, ${specColors[i % 6]}, ${specColors[(i + 2) % 6]})`, width: 56, height: 56, borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '1.2rem', fontWeight: 700, color: '#fff', flexShrink: 0, overflow: 'hidden' }}>
                                    {doc.userId?.profileImage ? (
                                        <img src={`${API.defaults.baseURL.replace('/api', '')}${doc.userId.profileImage}`} alt={doc.userId.name} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                                    ) : initials(doc.userId?.name)}
                                </div>
                                <div>
                                    <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                                        <h3 style={{ fontWeight: 700, fontSize: '1rem', margin: 0 }}>{doc.userId?.name}</h3>
                                        <svg width="14" height="14" viewBox="0 0 24 24" fill="#0ea5e9" style={{ marginTop: 2 }}><path d="M12 2L9.12 4.12L5.67 3.67L5.22 7.12L2 9L4.12 12L2 15L5.22 16.88L5.67 20.33L9.12 19.88L12 22L14.88 19.88L18.33 20.33L18.78 16.88L22 15L19.88 12L22 9L18.78 7.12L18.33 3.67L14.88 4.12L12 2Z" /><path d="M9 12L11 14L15 10" stroke="#fff" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" /></svg>
                                    </div>
                                    <p className="spec" style={{ fontSize: '0.82rem', color: 'var(--primary)', fontWeight: 600, marginTop: 2 }}>{doc.specialization}</p>
                                </div>
                            </div>
                            <div className="meta">
                                <span style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
                                    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><path d="M18 10h-1.26A8 8 0 1 0 9 20h9a5 5 0 0 0 0-10z" /></svg> {doc.hospitalName}
                                </span>
                                <span style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
                                    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="10" /><polyline points="12 6 12 12 16 14" /></svg> {doc.experience} yrs exp
                                </span>
                            </div>
                            <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: 14, alignItems: 'center' }}>
                                <div>
                                    <span className="stars">{'★'.repeat(Math.round(doc.rating || 4))}{'☆'.repeat(5 - Math.round(doc.rating || 4))}</span>
                                    <span style={{ color: 'var(--text-dim)', fontSize: '0.8rem' }}> ({doc.totalReviews || 0})</span>
                                </div>
                                <span style={{ fontWeight: 700, color: 'var(--accent)', fontSize: '1rem' }}>LKR {doc.fees?.toLocaleString()}</span>
                            </div>
                            <button className="btn btn-primary btn-sm" style={{ width: '100%', marginTop: 14 }} onClick={e => { e.stopPropagation(); navigate(`/patient/book/${doc._id}`); }}>
                                Book Appointment
                            </button>
                        </div>
                    ))}
                </div>
            )}
        </div>
    );
};

export default FindDoctors;
