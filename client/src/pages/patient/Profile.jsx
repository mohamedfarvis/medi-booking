import { useState, useRef } from 'react';
import { useAuth } from '../../context/AuthContext';
import API from '../../services/api';
import toast from 'react-hot-toast';

const PatientProfile = () => {
    const { user, updateUser } = useAuth();
    const [form, setForm] = useState({ name: user?.name || '', phone: user?.phone || '' });
    const [pwForm, setPwForm] = useState({ currentPassword: '', newPassword: '', confirmPassword: '' });
    const [loading, setLoading] = useState(false);
    const [tab, setTab] = useState('profile');
    const fileInputRef = useRef(null);

    const handleProfileSave = async (e) => {
        e.preventDefault();
        setLoading(true);
        try {
            const { data } = await API.put('/users/profile', form);
            updateUser(data.user);
            toast.success('Profile updated!');
        } catch (err) { toast.error(err.response?.data?.message || 'Failed'); } finally { setLoading(false); }
    };

    const handlePasswordChange = async (e) => {
        e.preventDefault();
        if (pwForm.newPassword !== pwForm.confirmPassword) return toast.error('Passwords do not match');
        setLoading(true);
        try {
            await API.put('/users/change-password', { currentPassword: pwForm.currentPassword, newPassword: pwForm.newPassword });
            toast.success('Password changed!');
            setPwForm({ currentPassword: '', newPassword: '', confirmPassword: '' });
        } catch (err) { toast.error(err.response?.data?.message || 'Failed'); } finally { setLoading(false); }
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
        } catch (err) { toast.error(err.response?.data?.message || 'Upload failed'); }
    };

    const initials = user?.name?.split(' ').map(n => n[0]).join('').slice(0, 2).toUpperCase();

    return (
        <div>
            <div className="page-header">
                <h1 style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                    <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><path d="M19 21v-2a4 4 0 0 0-4-4H9a4 4 0 0 0-4 4v2" /><circle cx="12" cy="7" r="4" /></svg>
                    My Profile
                </h1>
            </div>
            <div style={{ display: 'flex', gap: 20, flexWrap: 'wrap' }}>
                {/* Avatar Card */}
                <div className="card" style={{ width: 220, alignSelf: 'flex-start', textAlign: 'center' }}>
                    <div style={{ position: 'relative', width: 80, height: 80, margin: '0 auto 14px' }}>
                        <div style={{ width: '100%', height: '100%', borderRadius: '50%', background: 'linear-gradient(135deg,#0ea5e9,#6366f1)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 700, fontSize: '1.6rem', color: '#fff', overflow: 'hidden' }}>
                            {user?.profileImage ? (
                                <img src={`${API.defaults.baseURL.replace('/api', '')}${user.profileImage}`} alt={user.name} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                            ) : initials}
                        </div>
                        <button
                            onClick={() => fileInputRef.current.click()}
                            style={{ position: 'absolute', bottom: -5, right: -5, width: 28, height: 28, borderRadius: '50%', background: '#fff', border: '1px solid var(--border)', display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer', boxShadow: '0 2px 4px rgba(0,0,0,0.1)', color: 'var(--primary)' }}
                        >
                            <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7" /><path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z" /></svg>
                        </button>
                        <input type="file" ref={fileInputRef} onChange={handleImageUpload} style={{ display: 'none' }} accept="image/*" />
                    </div>
                    <h3 style={{ fontWeight: 700 }}>{user?.name}</h3>
                    <p style={{ color: 'var(--primary)', fontSize: '0.85rem', fontWeight: 600, textTransform: 'capitalize', marginBottom: 4 }}>{user?.role}</p>
                    <p style={{ color: 'var(--text-muted)', fontSize: '0.82rem' }}>{user?.email}</p>
                </div>

                {/* Forms */}
                <div style={{ flex: 1, minWidth: 300 }}>
                    <div className="tabs">
                        <button className={`tab${tab === 'profile' ? ' active' : ''}`} onClick={() => setTab('profile')}>Profile Info</button>
                        <button className={`tab${tab === 'password' ? ' active' : ''}`} onClick={() => setTab('password')}>Change Password</button>
                    </div>

                    {tab === 'profile' ? (
                        <div className="card">
                            <form onSubmit={handleProfileSave}>
                                <div className="form-group"><label>Full Name</label><input className="form-control" value={form.name} onChange={e => setForm({ ...form, name: e.target.value })} required /></div>
                                <div className="form-group"><label>Email</label><input className="form-control" value={user?.email} disabled style={{ opacity: 0.5 }} /></div>
                                <div className="form-group"><label>Phone</label><input className="form-control" value={form.phone} onChange={e => setForm({ ...form, phone: e.target.value })} placeholder="+94 77 000 0000" /></div>
                                <button className="btn btn-primary" type="submit" disabled={loading}>{loading ? <><span className="spinner" />Saving...</> : 'Save Changes'}</button>
                            </form>
                        </div>
                    ) : (
                        <div className="card">
                            <form onSubmit={handlePasswordChange}>
                                {['currentPassword', 'newPassword', 'confirmPassword'].map(field => (
                                    <div className="form-group" key={field}>
                                        <label>{field === 'currentPassword' ? 'Current Password' : field === 'newPassword' ? 'New Password' : 'Confirm New Password'}</label>
                                        <input className="form-control" type="password" placeholder="••••••••" value={pwForm[field]} onChange={e => setPwForm({ ...pwForm, [field]: e.target.value })} required />
                                    </div>
                                ))}
                                <button className="btn btn-primary" type="submit" disabled={loading}>{loading ? 'Changing...' : 'Change Password'}</button>
                            </form>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
};

export default PatientProfile;
