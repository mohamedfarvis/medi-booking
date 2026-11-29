import { useState, useEffect } from 'react';
import API from '../../services/api';
import toast from 'react-hot-toast';

const MedicalRecords = () => {
    const [records, setRecords] = useState([]);
    const [loading, setLoading] = useState(true);
    const [uploading, setUploading] = useState(false);
    const [showModal, setShowModal] = useState(false);
    const [filter, setFilter] = useState('All');
    const [form, setForm] = useState({ title: '', category: 'Report', file: null, date: new Date().toISOString().split('T')[0] });

    const categories = ['All', 'Report', 'Lab', 'Imaging', 'Prescription'];

    const loadRecords = async () => {
        try {
            const { data } = await API.get('/records');
            setRecords(data.records);
        } catch {
            toast.error('Failed to load records');
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        loadRecords();
    }, []);

    const handleUpload = async (e) => {
        e.preventDefault();
        if (!form.file || !form.title) return toast.error('File and Title are required');

        const formData = new FormData();
        formData.append('title', form.title);
        formData.append('category', form.category);
        formData.append('date', form.date);
        formData.append('file', form.file);

        setUploading(true);
        try {
            await API.post('/records', formData, {
                headers: { 'Content-Type': 'multipart/form-data' }
            });
            toast.success('Record uploaded successfully');
            setShowModal(false);
            setForm({ title: '', category: 'Report', file: null, date: new Date().toISOString().split('T')[0] });
            loadRecords();
        } catch {
            toast.error('Upload failed');
        } finally {
            setUploading(false);
        }
    };

    const deleteRecord = async (id) => {
        if (!window.confirm('Delete this record forever?')) return;
        try {
            await API.delete(`/records/${id}`);
            toast.success('Record removed');
            loadRecords();
        } catch {
            toast.error('Failed to delete');
        }
    };

    const filtered = filter === 'All' ? records : records.filter(r => r.category === filter);

    const getIcon = (cat) => {
        switch (cat) {
            case 'Report': return '📄';
            case 'Lab': return '🧪';
            case 'Imaging': return '🩻';
            case 'Prescription': return '💊';
            default: return '📁';
        }
    };

    return (
        <div style={{ maxWidth: 1100, margin: '0 auto' }}>
            <div className="page-header" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <div>
                    <h1>Medical Records Vault</h1>
                    <p style={{ color: 'var(--text-dim)', fontSize: '0.9rem' }}>Securely store and manage your health documents.</p>
                </div>
                <button className="btn btn-primary btn-lg" onClick={() => setShowModal(true)} style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" /><polyline points="17 8 12 3 7 8" /><line x1="12" y1="3" x2="12" y2="15" /></svg>
                    Upload Record
                </button>
            </div>

            <div className="tabs" style={{ marginBottom: 25 }}>
                {categories.map(c => (
                    <button
                        key={c}
                        className={`tab${filter === c ? ' active' : ''}`}
                        onClick={() => setFilter(c)}
                        style={{ padding: '10px 24px', fontSize: '0.95rem' }}
                    >
                        {c} ({c === 'All' ? records.length : records.filter(r => r.category === c).length})
                    </button>
                ))}
            </div>

            {loading ? <div style={{ textAlign: 'center', padding: 100 }}><span className="spinner" /></div> : (
                <div className="grid-3">
                    {filtered.map(r => (
                        <div key={r._id} className="card shadow-sm" style={{ padding: 20, position: 'relative', border: '1.5px solid #f1f5f9', transition: 'transform 0.2s', cursor: 'default' }}>
                            <div style={{ position: 'absolute', top: 15, right: 15 }}>
                                <button onClick={() => deleteRecord(r._id)} style={{ background: 'none', color: '#cbd5e1', padding: 5 }} onMouseOver={e => e.currentTarget.style.color = 'var(--danger)'} onMouseOut={e => e.currentTarget.style.color = '#cbd5e1'}>
                                    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><path d="M3 6h18" /><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6" /><path d="M8 6V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2" /></svg>
                                </button>
                            </div>
                            <div style={{ display: 'flex', gap: 16 }}>
                                <div style={{ width: 54, height: 54, background: 'var(--primary-xlight)', borderRadius: 14, fontSize: '1.5rem', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                                    {getIcon(r.category)}
                                </div>
                                <div style={{ flex: 1, pr: 20 }}>
                                    <h3 style={{ fontSize: '1.05rem', fontWeight: 700, margin: '0 0 4px 0', color: 'var(--text)' }}>{r.title}</h3>
                                    <p style={{ fontSize: '0.8rem', color: 'var(--text-dim)', margin: 0 }}>{r.category} · {new Date(r.date).toLocaleDateString()}</p>
                                </div>
                            </div>
                            <div style={{ marginTop: 20, display: 'flex', gap: 10 }}>
                                <a
                                    href={`http://localhost:5000${r.fileUrl}`}
                                    target="_blank"
                                    rel="noreferrer"
                                    className="btn btn-outline"
                                    style={{ flex: 1, fontSize: '0.82rem', padding: '8px 0', justifyContent: 'center' }}
                                >
                                    View
                                </a>
                                <a
                                    href={`http://localhost:5000${r.fileUrl}`}
                                    download
                                    className="btn btn-primary"
                                    style={{ flex: 1, fontSize: '0.82rem', padding: '8px 0', justifyContent: 'center' }}
                                >
                                    Download
                                </a>
                            </div>
                        </div>
                    ))}
                    {filtered.length === 0 && (
                        <div style={{ gridColumn: '1/-1', textAlign: 'center', padding: '80px 0', background: 'var(--bg-alt)', borderRadius: 24, border: '2px dashed #e2e8f0' }}>
                            <div style={{ fontSize: '3rem', marginBottom: 15 }}>📂</div>
                            <p style={{ color: 'var(--text-dim)' }}>No records found in this category.</p>
                            <button className="btn btn-primary" style={{ marginTop: 15 }} onClick={() => setShowModal(true)}>Upload Your First Record</button>
                        </div>
                    )}
                </div>
            )}

            {/* Upload Modal */}
            {showModal && (
                <div className="modal-overlay" onClick={() => setShowModal(false)}>
                    <div className="modal" style={{ maxWidth: 500 }} onClick={e => e.stopPropagation()}>
                        <div className="modal-header">
                            <h2>Upload Medical Record</h2>
                            <button onClick={() => setShowModal(false)}><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><line x1="18" y1="6" x2="6" y2="18" /><line x1="6" y1="6" x2="18" y2="18" /></svg></button>
                        </div>
                        <form onSubmit={handleUpload}>
                            <div className="form-group">
                                <label>Record Title *</label>
                                <input className="form-control" placeholder="e.g. Heart Checkup Report" value={form.title} onChange={e => setForm({ ...form, title: e.target.value })} required />
                            </div>
                            <div className="grid-2">
                                <div className="form-group">
                                    <label>Category</label>
                                    <select className="form-control" value={form.category} onChange={e => setForm({ ...form, category: e.target.value })}>
                                        {categories.filter(c => c !== 'All').map(c => <option key={c} value={c}>{c}</option>)}
                                    </select>
                                </div>
                                <div className="form-group">
                                    <label>Date</label>
                                    <input className="form-control" type="date" value={form.date} onChange={e => setForm({ ...form, date: e.target.value })} />
                                </div>
                            </div>
                            <div className="form-group">
                                <label>File (PDF or Image) *</label>
                                <div style={{ position: 'relative', border: '2px dashed #e2e8f0', borderRadius: 12, padding: 20, textAlign: 'center', background: '#f8fafc' }}>
                                    <input
                                        type="file"
                                        onChange={e => setForm({ ...form, file: e.target.files[0] })}
                                        style={{ position: 'absolute', inset: 0, opacity: 0, cursor: 'pointer' }}
                                        required
                                    />
                                    <div style={{ color: 'var(--text-dim)' }}>
                                        {form.file ? <span style={{ color: 'var(--primary)', fontWeight: 600 }}>{form.file.name}</span> : 'Click to select or drag and drop'}
                                    </div>
                                </div>
                            </div>
                            <div style={{ display: 'flex', gap: 12, marginTop: 10 }}>
                                <button type="button" className="btn btn-outline" onClick={() => setShowModal(false)} style={{ flex: 1 }}>Cancel</button>
                                <button type="submit" className="btn btn-primary" disabled={uploading} style={{ flex: 2 }}>
                                    {uploading ? 'Uploading...' : 'Save Record'}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
};

export default MedicalRecords;
