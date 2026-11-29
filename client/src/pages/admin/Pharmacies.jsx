import { useState, useEffect } from 'react';
import API from '../../services/api';
import { toast } from 'react-hot-toast';

export default function AdminPharmacies() {
    const [pharmacies, setPharmacies] = useState([]);
    const [loading, setLoading] = useState(true);
    const [showModal, setShowModal] = useState(false);
    const [editing, setEditing] = useState(null);
    const [form, setForm] = useState({
        name: '',
        location: '',
        contactNumber: '',
        email: '',
        description: ''
    });

    useEffect(() => {
        fetchPharmacies();
    }, []);

    const fetchPharmacies = async () => {
        setLoading(true);
        try {
            const { data } = await API.get('/pharmacy/pharmacies');
            setPharmacies(data.pharmacies);
        } catch (err) {
            toast.error('Failed to load pharmacies');
        } finally {
            setLoading(false);
        }
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        try {
            if (editing) {
                await API.patch(`/pharmacy/pharmacies/${editing}`, form);
                toast.success('Pharmacy updated');
            } else {
                await API.post('/pharmacy/pharmacies', form);
                toast.success('Pharmacy added successfully');
            }
            setShowModal(false);
            setEditing(null);
            setForm({ name: '', location: '', contactNumber: '', email: '', description: '' });
            fetchPharmacies();
        } catch (err) {
            toast.error('Operation failed');
        }
    };

    const handleDelete = async (id) => {
        if (!window.confirm('Are you sure you want to remove this pharmacy?')) return;
        try {
            await API.delete(`/pharmacy/pharmacies/${id}`);
            toast.success('Pharmacy removed');
            fetchPharmacies();
        } catch (err) {
            toast.error('Deletion failed');
        }
    };

    return (
        <div style={{ padding: '2rem' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2rem' }}>
                <h1 style={{ fontWeight: 800, fontSize: '2rem' }}>Manage Pharmacies</h1>
                <button
                    onClick={() => { setEditing(null); setShowModal(true); }}
                    style={{ padding: '0.75rem 1.5rem', backgroundColor: '#8b5cf6', color: 'white', border: 'none', borderRadius: '10px', fontWeight: 600, cursor: 'pointer' }}
                >
                    Add New Pharmacy
                </button>
            </div>

            {loading ? (
                <div>Loading pharmacies...</div>
            ) : (
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))', gap: '1.5rem' }}>
                    {pharmacies.map(p => (
                        <div key={p._id} style={{ backgroundColor: 'white', padding: '1.5rem', borderRadius: '15px', border: '1px solid #e2e8f0' }}>
                            <h3 style={{ margin: '0 0 1rem 0' }}>{p.name}</h3>
                            <div style={{ fontSize: '0.9rem', color: '#64748b', marginBottom: '1.5rem' }}>
                                <p style={{ margin: '0.25rem 0' }}>📍 {p.location}</p>
                                <p style={{ margin: '0.25rem 0' }}>📞 {p.contactNumber}</p>
                                <p style={{ margin: '0.25rem 0' }}>✉️ {p.email}</p>
                            </div>
                            <div style={{ display: 'flex', gap: '0.5rem' }}>
                                <button
                                    onClick={() => { setEditing(p._id); setForm(p); setShowModal(true); }}
                                    style={{ flex: 1, padding: '0.5rem', border: '1px solid #e2e8f0', borderRadius: '8px', cursor: 'pointer' }}
                                >
                                    Edit
                                </button>
                                <button
                                    onClick={() => handleDelete(p._id)}
                                    style={{ flex: 1, padding: '0.5rem', border: 'none', backgroundColor: '#fee2e2', color: '#ef4444', borderRadius: '8px', cursor: 'pointer' }}
                                >
                                    Remove
                                </button>
                            </div>
                        </div>
                    ))}
                </div>
            )}

            {showModal && (
                <div style={{ position: 'fixed', top: 0, left: 0, width: '100%', height: '100%', backgroundColor: 'rgba(0,0,0,0.5)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 3000 }}>
                    <div style={{ backgroundColor: 'white', padding: '2rem', borderRadius: '20px', width: '450px' }}>
                        <h2 style={{ marginBottom: '1.5rem' }}>{editing ? 'Edit Pharmacy' : 'Register New Pharmacy'}</h2>
                        <form onSubmit={handleSubmit}>
                            <input
                                placeholder="Pharmacy Name"
                                value={form.name}
                                onChange={e => setForm({ ...form, name: e.target.value })}
                                style={{ width: '100%', padding: '0.75rem', marginBottom: '1rem', border: '1px solid #e2e8f0', borderRadius: '8px' }}
                                required
                            />
                            <input
                                placeholder="Location"
                                value={form.location}
                                onChange={e => setForm({ ...form, location: e.target.value })}
                                style={{ width: '100%', padding: '0.75rem', marginBottom: '1rem', border: '1px solid #e2e8f0', borderRadius: '8px' }}
                                required
                            />
                            <input
                                placeholder="Contact Number"
                                value={form.contactNumber}
                                onChange={e => setForm({ ...form, contactNumber: e.target.value })}
                                style={{ width: '100%', padding: '0.75rem', marginBottom: '1rem', border: '1px solid #e2e8f0', borderRadius: '8px' }}
                                required
                            />
                            <input
                                placeholder="Email"
                                type="email"
                                value={form.email}
                                onChange={e => setForm({ ...form, email: e.target.value })}
                                style={{ width: '100%', padding: '0.75rem', marginBottom: '1rem', border: '1px solid #e2e8f0', borderRadius: '8px' }}
                                required
                            />
                            <textarea
                                placeholder="Description"
                                value={form.description}
                                onChange={e => setForm({ ...form, description: e.target.value })}
                                style={{ width: '100%', padding: '0.75rem', marginBottom: '1.5rem', border: '1px solid #e2e8f0', borderRadius: '8px', minHeight: '100px' }}
                            />
                            <div style={{ display: 'flex', gap: '1rem' }}>
                                <button type="button" onClick={() => setShowModal(false)} style={{ flex: 1, padding: '0.75rem', border: '1px solid #e2e8f0', borderRadius: '10px', cursor: 'pointer' }}>Cancel</button>
                                <button type="submit" style={{ flex: 1, padding: '0.75rem', border: 'none', backgroundColor: '#8b5cf6', color: 'white', borderRadius: '10px', fontWeight: 600, cursor: 'pointer' }}>Save Pharmacy</button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
}
