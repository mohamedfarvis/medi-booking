import { useEffect, useState } from 'react';
import API from '../../services/api';
import toast from 'react-hot-toast';

const AdminDoctors = () => {
    const [doctors, setDoctors] = useState([]);
    const [loading, setLoading] = useState(true);
    const load = async () => { try { const { data } = await API.get('/admin/doctors'); setDoctors(data.doctors); } catch { } finally { setLoading(false); } };
    useEffect(() => { load(); }, []);

    const approve = async (id) => { try { await API.put(`/admin/doctors/${id}/approve`); toast.success('Doctor approved!'); load(); } catch { toast.error('Failed'); } };
    const remove = async (id) => { if (!window.confirm('Remove this doctor?')) return; try { await API.delete(`/admin/doctors/${id}`); toast.success('Doctor removed'); load(); } catch { toast.error('Failed'); } };

    return (
        <div>
            <div className="page-header">
                <h1 style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                    <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><path d="M4.8 2.3A.3.3 0 1 0 5 2H4a2 2 0 0 0-2 2v5a6 6 0 0 0 6 6 6 6 0 0 0 6-6V4a2 2 0 0 0-2-2h-1" /><path d="M8 15v1a6 6 0 0 0 6 6 6 6 0 0 0 6-6v-4" /><circle cx="20" cy="10" r="2" /></svg>
                    Manage Doctors
                </h1>
                <div style={{ display: 'flex', gap: 10 }}>
                    <span style={{ background: 'rgba(245,158,11,0.15)', color: 'var(--warning)', padding: '6px 14px', borderRadius: 20, fontSize: '0.82rem', fontWeight: 600, display: 'flex', alignItems: 'center', gap: 6 }}>
                        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="10" /><polyline points="12 6 12 12 16 14" /></svg>
                        Pending: {doctors.filter(d => !d.isApproved).length}
                    </span>
                    <span style={{ background: 'rgba(16,185,129,0.15)', color: 'var(--accent)', padding: '6px 14px', borderRadius: 20, fontSize: '0.82rem', fontWeight: 600, display: 'flex', alignItems: 'center', gap: 6 }}>
                        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round"><polyline points="20 6 9 17 4 12" /></svg>
                        Approved: {doctors.filter(d => d.isApproved).length}
                    </span>
                </div>
            </div>
            {loading ? <div style={{ textAlign: 'center', padding: 60 }}><span className="spinner" /></div> : (
                <div className="table-wrap"><table>
                    <thead><tr><th>Doctor</th><th>Specialization</th><th>Hospital</th><th>Experience</th><th>Fee (LKR)</th><th>Status</th><th>Actions</th></tr></thead>
                    <tbody>{doctors.map(d => (
                        <tr key={d._id}>
                            <td><div style={{ fontWeight: 600 }}>{d.userId?.name}</div><div style={{ color: 'var(--text-muted)', fontSize: '0.8rem' }}>{d.userId?.email}</div></td>
                            <td>{d.specialization}</td>
                            <td style={{ color: 'var(--text-muted)', fontSize: '0.85rem' }}>{d.hospitalName}</td>
                            <td>{d.experience} yrs</td>
                            <td style={{ color: 'var(--accent)', fontWeight: 600 }}>{d.fees?.toLocaleString()}</td>
                            <td><span className={`badge ${d.isApproved ? 'badge-approved' : 'badge-pending'}`}>{d.isApproved ? 'Approved' : 'Pending'}</span></td>
                            <td><div style={{ display: 'flex', gap: 6 }}>
                                {!d.isApproved && <button className="btn btn-success btn-sm" onClick={() => approve(d._id)} style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
                                    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round"><polyline points="20 6 9 17 4 12" /></svg>
                                    Approve
                                </button>}
                                <button className="btn btn-danger btn-sm" onClick={() => remove(d._id)}>Remove</button>
                            </div></td>
                        </tr>
                    ))}</tbody>
                </table></div>
            )}
        </div>
    );
};
export default AdminDoctors;
