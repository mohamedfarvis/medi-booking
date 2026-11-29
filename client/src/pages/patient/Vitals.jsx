import { useState, useEffect } from 'react';
import API from '../../services/api';
import toast from 'react-hot-toast';
import VitalsCharts from '../../components/VitalsCharts';

const Vitals = () => {
    const [vitals, setVitals] = useState([]);
    const [loading, setLoading] = useState(true);
    const [form, setForm] = useState({ type: 'Heart Rate', value: '', unit: 'bpm', date: new Date().toISOString().split('T')[0] });

    const units = {
        'Heart Rate': 'bpm',
        'Blood Pressure': 'mmHg',
        'Weight': 'kg',
        'Glucose': 'mg/dL'
    };

    const loadVitals = async () => {
        try {
            const { data } = await API.get('/vitals');
            setVitals(data.vitals);
        } catch (err) {
            toast.error('Failed to load vitals');
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        loadVitals();
    }, []);

    const handleSubmit = async (e) => {
        e.preventDefault();
        if (!form.value) return toast.error('Please enter a value');
        try {
            await API.post('/vitals', form);
            toast.success('Vital reading added');
            setForm({ ...form, value: '' });
            loadVitals();
        } catch (err) {
            toast.error('Failed to add vital');
        }
    };

    const deleteReading = async (id) => {
        if (!window.confirm('Remove this reading?')) return;
        try {
            await API.delete(`/vitals/${id}`);
            toast.success('Reading removed');
            loadVitals();
        } catch (err) {
            toast.error('Failed to remove');
        }
    };

    return (
        <div className="vitals-page">
            <div className="page-header">
                <h1>
                    <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><polyline points="22 12 18 12 15 21 9 3 6 12 2 12" /></svg>
                    Smart Health Vitals
                </h1>
            </div>

            <div className="grid-2" style={{ gridTemplateColumns: '350px 1fr', alignItems: 'start' }}>
                {/* Logger Form */}
                <div className="card">
                    <h3 style={{ marginBottom: 20, fontSize: '1.1rem' }}>Log New Reading</h3>
                    <form onSubmit={handleSubmit}>
                        <div className="form-group">
                            <label>Vital Type</label>
                            <select
                                className="form-control"
                                value={form.type}
                                onChange={e => setForm({ ...form, type: e.target.value, unit: units[e.target.value] })}
                            >
                                {Object.keys(units).map(t => <option key={t} value={t}>{t}</option>)}
                            </select>
                        </div>
                        <div className="form-group">
                            <label>Value ({form.unit})</label>
                            <input
                                className="form-control"
                                type="text"
                                placeholder={form.type === 'Blood Pressure' ? 'e.g. 120/80' : 'Enter value'}
                                value={form.value}
                                onChange={e => setForm({ ...form, value: e.target.value })}
                            />
                        </div>
                        <div className="form-group">
                            <label>Date</label>
                            <input
                                className="form-control"
                                type="date"
                                value={form.date}
                                onChange={e => setForm({ ...form, date: e.target.value })}
                            />
                        </div>
                        <button className="btn btn-primary btn-lg" style={{ width: '100%', justifyContent: 'center', marginTop: 10 }}>
                            Save Reading
                        </button>
                    </form>

                    <div style={{ marginTop: 30 }}>
                        <h4 style={{ fontSize: '0.85rem', color: 'var(--text-dim)', textTransform: 'uppercase', marginBottom: 15 }}>Recent History</h4>
                        <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                            {vitals.slice(0, 5).map(v => (
                                <div key={v._id} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '10px 14px', background: 'var(--bg)', borderRadius: 10, border: '1px solid var(--border)' }}>
                                    <div>
                                        <p style={{ fontSize: '0.85rem', fontWeight: 700 }}>{v.value} {v.unit}</p>
                                        <p style={{ fontSize: '0.75rem', color: 'var(--text-dim)' }}>{v.type} · {new Date(v.date).toLocaleDateString()}</p>
                                    </div>
                                    <button onClick={() => deleteReading(v._id)} style={{ color: 'var(--danger)', background: 'none', padding: 4 }}>
                                        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><path d="M3 6h18" /><path d="M19 6v14c0 1-1 2-2 2H7c-1 0-2-1-2-2V6" /><path d="M8 6V4c0-1 1-2 2-2h4c1 0 2 1 2 2v2" /></svg>
                                    </button>
                                </div>
                            ))}
                            {vitals.length === 0 && <p style={{ textAlign: 'center', fontSize: '0.85rem', color: 'var(--text-dim)' }}>No readings yet</p>}
                        </div>
                    </div>
                </div>

                {/* Progress Charts */}
                {loading ? <div style={{ textAlign: 'center', padding: 40 }}><span className="spinner" /></div> : <VitalsCharts vitals={vitals} />}
            </div>
        </div>
    );
};

export default Vitals;
