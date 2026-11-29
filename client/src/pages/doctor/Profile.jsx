import { useState, useEffect, useRef } from 'react';
import { useAuth } from '../../context/AuthContext';
import API from '../../services/api';
import toast from 'react-hot-toast';

const DoctorProfile = () => {
    const { user } = useAuth();
    const [doctor, setDoctor] = useState(null);
    const [form, setForm] = useState({});
    const [feedbacks, setFeedbacks] = useState([]);
    const [loading, setLoading] = useState(true);
    const [loadingFeedbacks, setLoadingFeedbacks] = useState(true);
    const [saving, setSaving] = useState(false);
    const fileInputRef = useRef(null);
    const { updateUser } = useAuth();

    useEffect(() => {
        API.get('/doctors/me').then(r => {
            setDoctor(r.data.doctor);
            setForm({
                specialization: r.data.doctor?.specialization || '',
                experience: r.data.doctor?.experience || '',
                fees: r.data.doctor?.fees || '',
                hospitalName: r.data.doctor?.hospitalName || '',
                department: r.data.doctor?.department || '',
                bio: r.data.doctor?.bio || '',
                qualifications: r.data.doctor?.qualifications?.join(', ') || '',
            });
            // Fetch feedbacks for the doctor
            if (r.data.doctor?._id) {
                API.get(`/feedback/doctor/${r.data.doctor._id}`)
                    .then(res => setFeedbacks(res.data.data))
                    .catch(() => { })
                    .finally(() => setLoadingFeedbacks(false));
            }
        }).catch(() => { }).finally(() => setLoading(false));
    }, []);

    const save = async (e) => {
        e.preventDefault(); setSaving(true);
        try {
            await API.put('/doctors/me', { ...form, qualifications: form.qualifications.split(',').map(q => q.trim()).filter(Boolean) });
            toast.success('Professional details updated!');
        } catch { toast.error('Failed to save details'); } finally { setSaving(false); }
    };

    const handleImageUpload = async (e) => {
        const file = e.target.files[0];
        if (!file) return;

        const formData = new FormData();
        formData.append('profileImage', file);

        try {
            const { data } = await API.put('/users/profile', formData, {
                headers: { 'Content-Type': 'multipart/form-data' }
            });
            updateUser(data.user);
            toast.success('Profile image updated!');
        } catch (err) {
            toast.error(err.response?.data?.message || 'Upload failed');
        }
    };

    const initials = user?.name?.split(' ').map(n => n[0]).join('').slice(0, 2).toUpperCase();

    return (
        <div>
            <div className="page-header">
                <h1 style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                    <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><path d="M4.8 2.3A.3.3 0 1 0 5 2H4a2 2 0 0 0-2 2v5a6 6 0 0 0 6 6 6 6 0 0 0 6-6V4a2 2 0 0 0-2-2h-1" /><path d="M8 15v1a6 6 0 0 0 6 6 6 6 0 0 0 6-6v-4" /><circle cx="20" cy="10" r="2" /></svg>
                    Doctor Profile
                </h1>
            </div>
            <div className="grid-2">
                <div className="card" style={{ alignSelf: 'flex-start' }}>
                    <div style={{ textAlign: 'center', marginBottom: 20 }}>
                        <div style={{ position: 'relative', width: 100, height: 100, margin: '0 auto 16px' }}>
                            <div style={{ width: '100%', height: '100%', borderRadius: '50%', background: 'linear-gradient(135deg,#0ea5e9,#6366f1)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 700, fontSize: '2rem', color: '#fff', overflow: 'hidden', border: '4px solid #fff', boxShadow: '0 4px 12px rgba(0,0,0,0.1)' }}>
                                {user?.profileImage ? (
                                    <img src={`${API.defaults.baseURL.replace('/api', '')}${user.profileImage}`} alt={user.name} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                                ) : initials}
                            </div>
                            <button
                                onClick={() => fileInputRef.current.click()}
                                style={{ position: 'absolute', bottom: 0, right: 0, width: 32, height: 32, borderRadius: '50%', background: '#fff', border: '1px solid var(--border)', display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer', boxShadow: '0 2px 6px rgba(0,0,0,0.1)', color: 'var(--primary)' }}
                            >
                                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7" /><path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z" /></svg>
                            </button>
                            <input type="file" ref={fileInputRef} onChange={handleImageUpload} style={{ display: 'none' }} accept="image/*" />
                        </div>
                        <h3 style={{ fontWeight: 700 }}>{user?.name}</h3>
                        <p style={{ color: 'var(--primary)', fontSize: '0.85rem', fontWeight: 600 }}>{user?.email}</p>
                    </div>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                        {[
                            { label: 'Status', value: doctor?.isApproved ? 'Approved' : 'Pending Approval', color: doctor?.isApproved ? 'var(--accent)' : 'var(--warning)', icon: doctor?.isApproved ? <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round"><polyline points="20 6 9 17 4 12" /></svg> : <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="10" /><polyline points="12 6 12 12 16 14" /></svg> },
                            { label: 'Total Earnings', value: `LKR ${doctor?.totalEarnings?.toLocaleString() || 0}`, icon: <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><line x1="12" y1="2" x2="12" y2="22" /><path d="M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6" /></svg> },
                            { label: 'Rating', value: `${doctor?.rating || 0} (${doctor?.totalReviews || 0} reviews)`, icon: <svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2" /></svg> },
                        ].map(item => (
                            <div key={item.label} style={{ display: 'flex', justifyContent: 'space-between', padding: '10px', background: 'var(--bg)', borderRadius: 8, border: '1px solid var(--border)' }}>
                                <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                                    <span style={{ color: 'var(--text-muted)', display: 'flex' }}>{item.icon}</span>
                                    <span style={{ color: 'var(--text-muted)', fontSize: '0.85rem' }}>{item.label}</span>
                                </div>
                                <span style={{ fontWeight: 600, fontSize: '0.85rem', color: item.color || 'var(--text)' }}>{item.value}</span>
                            </div>
                        ))}
                    </div>
                </div>

                <div className="card">
                    {loading ? <div style={{ textAlign: 'center', padding: 40 }}><span className="spinner" /></div> : (
                        <form onSubmit={save}>
                            <div className="grid-2">
                                <div className="form-group"><label>Specialization</label><input className="form-control" value={form.specialization} onChange={e => setForm({ ...form, specialization: e.target.value })} /></div>
                                <div className="form-group"><label>Experience (years)</label><input className="form-control" type="number" value={form.experience} onChange={e => setForm({ ...form, experience: e.target.value })} /></div>
                            </div>
                            <div className="grid-2">
                                <div className="form-group"><label>Consultation Fee (LKR)</label><input className="form-control" type="number" value={form.fees} onChange={e => setForm({ ...form, fees: e.target.value })} /></div>
                                <div className="form-group"><label>Department</label><input className="form-control" value={form.department} onChange={e => setForm({ ...form, department: e.target.value })} /></div>
                            </div>
                            <div className="form-group"><label>Hospital Name</label><input className="form-control" value={form.hospitalName} onChange={e => setForm({ ...form, hospitalName: e.target.value })} /></div>
                            <div className="form-group"><label>Bio</label><textarea className="form-control" rows={3} value={form.bio} onChange={e => setForm({ ...form, bio: e.target.value })} style={{ resize: 'vertical' }} /></div>
                            <div className="form-group"><label>Qualifications (comma separated)</label><input className="form-control" value={form.qualifications} onChange={e => setForm({ ...form, qualifications: e.target.value })} placeholder="MBBS, MD, MRCP" /></div>
                            <button className="btn btn-primary" type="submit" disabled={saving}>{saving ? 'Saving...' : 'Save Profile'}</button>
                        </form>
                    )}
                </div>
            </div>

            {/* Feedbacks Section */}
            <div className="card" style={{ marginTop: 24 }}>
                <h3 style={{ fontWeight: 700, marginBottom: 20, display: 'flex', alignItems: 'center', gap: 10 }}>
                    <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z" /></svg>
                    My Reviews ({feedbacks.length})
                </h3>

                {loadingFeedbacks ? <div style={{ textAlign: 'center', padding: 20 }}><span className="spinner" /></div> :
                    feedbacks.length === 0 ? (
                        <div className="empty-state" style={{ padding: '20px 0' }}><p>No reviews received yet.</p></div>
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
export default DoctorProfile;
