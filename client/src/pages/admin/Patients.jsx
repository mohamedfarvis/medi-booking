import { useEffect, useState } from 'react';
import API from '../../services/api';
import toast from 'react-hot-toast';

const AdminPatients = () => {
    const [patients, setPatients] = useState([]);
    const [loading, setLoading] = useState(true);
    const [search, setSearch] = useState('');
    const load = async () => { try { const { data } = await API.get('/admin/patients'); setPatients(data.patients); } catch { } finally { setLoading(false); } };
    useEffect(() => { load(); }, []);

    const toggleBlock = async (id) => {
        try { const { data } = await API.put(`/admin/users/${id}/block`); toast.success(data.isBlocked ? 'User blocked' : 'User unblocked'); load(); }
        catch { toast.error('Failed'); }
    };

    const filtered = patients.filter(p => p.name?.toLowerCase().includes(search.toLowerCase()) || p.email?.toLowerCase().includes(search.toLowerCase()));

    return (
        <div>
            <div className="page-header">
                <h1 style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                    <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2" /><circle cx="9" cy="7" r="4" /><path d="M23 21v-2a4 4 0 0 0-3-3.87" /><path d="M16 3.13a4 4 0 0 1 0 7.75" /></svg>
                    Manage Patients
                </h1>
                <div className="search-bar">
                    <svg width="16" height="16" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth="2.5"><circle cx="11" cy="11" r="8" /><line x1="21" y1="21" x2="16.65" y2="16.65" /></svg>
                    <input className="form-control" placeholder="Search patients..." value={search} onChange={e => setSearch(e.target.value)} style={{ width: 240 }} />
                </div>
            </div>
            <p style={{ color: 'var(--text-muted)', marginBottom: 16, fontSize: '0.88rem' }}>Total: {filtered.length} patients</p>
            {loading ? <div style={{ textAlign: 'center', padding: 60 }}><span className="spinner" /></div> : (
                <div className="table-wrap"><table>
                    <thead><tr><th>Name</th><th>Email</th><th>Phone</th><th>Joined</th><th>Status</th><th>Action</th></tr></thead>
                    <tbody>{filtered.map(p => (
                        <tr key={p._id}>
                            <td><div style={{ display: 'flex', alignItems: 'center', gap: 10 }}><div style={{ width: 34, height: 34, borderRadius: '50%', background: 'linear-gradient(135deg,#0ea5e9,#6366f1)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '0.8rem', fontWeight: 700, color: '#fff', flexShrink: 0 }}>{p.name?.split(' ').map(n => n[0]).join('').slice(0, 2)}</div><span style={{ fontWeight: 600 }}>{p.name}</span></div></td>
                            <td style={{ color: 'var(--text-muted)' }}>{p.email}</td>
                            <td style={{ color: 'var(--text-muted)' }}>{p.phone || '—'}</td>
                            <td style={{ color: 'var(--text-muted)', fontSize: '0.82rem' }}>{new Date(p.createdAt).toLocaleDateString()}</td>
                            <td><span className={`badge ${p.isBlocked ? 'badge-rejected' : 'badge-approved'}`}>{p.isBlocked ? 'Blocked' : 'Active'}</span></td>
                            <td><button className={`btn btn-sm ${p.isBlocked ? 'btn-success' : 'btn-danger'}`} onClick={() => toggleBlock(p._id)}>{p.isBlocked ? 'Unblock' : 'Block'}</button></td>
                        </tr>
                    ))}</tbody>
                </table></div>
            )}
        </div>
    );
};
export default AdminPatients;
