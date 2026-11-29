import { useState, useEffect } from 'react';
import API from '../../services/api';
import { toast } from 'react-hot-toast';

export default function ManageInventory() {
    const [medicines, setMedicines] = useState([]);
    const [loading, setLoading] = useState(true);
    const [showModal, setShowModal] = useState(false);
    const [editing, setEditing] = useState(null);
    const [form, setForm] = useState({
        name: '',
        category: 'General',
        price: '',
        stock: '',
        description: ''
    });

    const categories = ['General', 'Pain Relief', 'Antibiotics', 'Respiratory', 'Heart', 'Vitamins'];

    useEffect(() => {
        fetchInventory();
    }, []);

    const fetchInventory = async () => {
        setLoading(true);
        try {
            // Need a way to fetch only medicines for THIS pharmacy
            // We can reuse getMedicines with pharmacyId filter
            // Assuming the pharmacist user object has pharmacyId
            const { data: userData } = await API.get('/auth/me');
            const pharmacyId = userData.user.pharmacyId;

            const { data } = await API.get(`/pharmacy/medicines?pharmacyId=${pharmacyId}`);
            setMedicines(data.medicines);
        } catch (err) {
            toast.error('Failed to load inventory');
        } finally {
            setLoading(false);
        }
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        try {
            if (editing) {
                // We'll need a PATCH route for medicines eventually, or use POST with ID
                await API.post('/pharmacy/medicines', { ...form, _id: editing });
                toast.success('Medicine updated');
            } else {
                await API.post('/pharmacy/medicines', form);
                toast.success('Medicine added to inventory');
            }
            setShowModal(false);
            setEditing(null);
            setForm({ name: '', category: 'General', price: '', stock: '', description: '' });
            fetchInventory();
        } catch (err) {
            toast.error('Operation failed');
        }
    };

    return (
        <div style={{ padding: '2rem', maxWidth: '1200px', margin: '0 auto' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2rem' }}>
                <div>
                    <h1 style={{ fontWeight: 800, fontSize: '2.5rem' }}>Manage Inventory</h1>
                    <p style={{ color: '#64748b' }}>Maintain your pharmacy's medicine records and stock levels.</p>
                </div>
                <button
                    onClick={() => { setEditing(null); setForm({ name: '', category: 'General', price: '', stock: '', description: '' }); setShowModal(true); }}
                    style={{ padding: '0.75rem 1.5rem', backgroundColor: '#8b5cf6', color: 'white', border: 'none', borderRadius: '12px', fontWeight: 600, cursor: 'pointer', boxShadow: '0 4px 12px rgba(139,92,246,0.3)' }}
                >
                    + Add New Medicine
                </button>
            </div>

            {loading ? (
                <div style={{ textAlign: 'center', padding: '4rem' }}><span className="spinner" /></div>
            ) : (
                <div style={{ backgroundColor: 'white', borderRadius: '20px', border: '1px solid #e2e8f0', overflow: 'hidden' }}>
                    <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left' }}>
                        <thead style={{ backgroundColor: '#f8fafc', borderBottom: '1px solid #e2e8f0' }}>
                            <tr>
                                <th style={{ padding: '1rem' }}>Medicine Name</th>
                                <th style={{ padding: '1rem' }}>Category</th>
                                <th style={{ padding: '1rem' }}>Price</th>
                                <th style={{ padding: '1rem' }}>Stock</th>
                                <th style={{ padding: '1rem' }}>Actions</th>
                            </tr>
                        </thead>
                        <tbody>
                            {medicines.map(med => (
                                <tr key={med._id} style={{ borderBottom: '1px solid #f1f5f9' }}>
                                    <td style={{ padding: '1rem' }}>
                                        <div style={{ fontWeight: 600 }}>{med.name}</div>
                                        <div style={{ fontSize: '0.75rem', color: '#94a3b8' }}>{med.description?.substring(0, 50)}...</div>
                                    </td>
                                    <td style={{ padding: '1rem' }}>
                                        <span style={{ padding: '0.25rem 0.75rem', borderRadius: '20px', backgroundColor: '#f1f5f9', fontSize: '0.75rem' }}>{med.category}</span>
                                    </td>
                                    <td style={{ padding: '1rem', fontWeight: 700, color: '#10b981' }}>LKR {med.price}</td>
                                    <td style={{ padding: '1rem' }}>
                                        <span style={{ color: med.stock < 10 ? '#ef4444' : '#1e293b', fontWeight: 600 }}>{med.stock}</span>
                                    </td>
                                    <td style={{ padding: '1rem' }}>
                                        <button
                                            onClick={() => { setEditing(med._id); setForm(med); setShowModal(true); }}
                                            style={{ background: 'none', border: 'none', color: '#8b5cf6', cursor: 'pointer', fontWeight: 600, marginRight: '1rem' }}
                                        >
                                            Edit
                                        </button>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            )}

            {showModal && (
                <div style={{ position: 'fixed', top: 0, left: 0, width: '100%', height: '100%', backgroundColor: 'rgba(0,0,0,0.5)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 3000 }}>
                    <div style={{ backgroundColor: 'white', padding: '2.5rem', borderRadius: '24px', width: '500px', boxShadow: '0 20px 25px -5px rgba(0,0,0,0.1)' }}>
                        <h2 style={{ marginBottom: '1.5rem', fontWeight: 800 }}>{editing ? 'Edit Medicine' : 'Add New Medicine'}</h2>
                        <form onSubmit={handleSubmit}>
                            <div style={{ marginBottom: '1.25rem' }}>
                                <label style={{ display: 'block', marginBottom: '0.5rem', fontSize: '0.875rem', fontWeight: 600 }}>Medicine Name</label>
                                <input
                                    value={form.name}
                                    onChange={e => setForm({ ...form, name: e.target.value })}
                                    style={{ width: '100%', padding: '0.75rem', border: '1px solid #e2e8f0', borderRadius: '10px' }}
                                    required
                                />
                            </div>
                            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem', marginBottom: '1.25rem' }}>
                                <div>
                                    <label style={{ display: 'block', marginBottom: '0.5rem', fontSize: '0.875rem', fontWeight: 600 }}>Category</label>
                                    <select
                                        value={form.category}
                                        onChange={e => setForm({ ...form, category: e.target.value })}
                                        style={{ width: '100%', padding: '0.75rem', border: '1px solid #e2e8f0', borderRadius: '10px' }}
                                    >
                                        {categories.map(c => <option key={c} value={c}>{c}</option>)}
                                    </select>
                                </div>
                                <div>
                                    <label style={{ display: 'block', marginBottom: '0.5rem', fontSize: '0.875rem', fontWeight: 600 }}>Price (LKR)</label>
                                    <input
                                        type="number"
                                        value={form.price}
                                        onChange={e => setForm({ ...form, price: e.target.value })}
                                        style={{ width: '100%', padding: '0.75rem', border: '1px solid #e2e8f0', borderRadius: '10px' }}
                                        required
                                    />
                                </div>
                            </div>
                            <div style={{ marginBottom: '1.25rem' }}>
                                <label style={{ display: 'block', marginBottom: '0.5rem', fontSize: '0.875rem', fontWeight: 600 }}>Stock Quantity</label>
                                <input
                                    type="number"
                                    value={form.stock}
                                    onChange={e => setForm({ ...form, stock: e.target.value })}
                                    style={{ width: '100%', padding: '0.75rem', border: '1px solid #e2e8f0', borderRadius: '10px' }}
                                    required
                                />
                            </div>
                            <div style={{ marginBottom: '2rem' }}>
                                <label style={{ display: 'block', marginBottom: '0.5rem', fontSize: '0.875rem', fontWeight: 600 }}>Description</label>
                                <textarea
                                    value={form.description}
                                    onChange={e => setForm({ ...form, description: e.target.value })}
                                    style={{ width: '100%', padding: '0.75rem', border: '1px solid #e2e8f0', borderRadius: '10px', minHeight: '80px' }}
                                />
                            </div>
                            <div style={{ display: 'flex', gap: '1rem' }}>
                                <button type="button" onClick={() => setShowModal(false)} style={{ flex: 1, padding: '0.8rem', border: '1px solid #e2e8f0', borderRadius: '12px', fontWeight: 600, cursor: 'pointer' }}>Cancel</button>
                                <button type="submit" style={{ flex: 1, padding: '0.8rem', border: 'none', backgroundColor: '#8b5cf6', color: 'white', borderRadius: '12px', fontWeight: 700, cursor: 'pointer' }}>Save Medicine</button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
}
