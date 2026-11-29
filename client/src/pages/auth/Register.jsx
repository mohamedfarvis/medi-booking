import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import toast from 'react-hot-toast';

const Register = () => {
    const { register } = useAuth();
    const navigate = useNavigate();
    const [form, setForm] = useState({ name: '', email: '', phone: '', password: '', confirmPassword: '', role: 'patient' });
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError('');
        if (!form.name.trim()) return setError('Full name is required');
        if (form.password.length < 6) return setError('Password must be at least 6 characters');
        if (form.password !== form.confirmPassword) return setError('Passwords do not match');

        setLoading(true);
        const res = await register({ name: form.name, email: form.email, phone: form.phone, password: form.password, role: form.role });
        setLoading(false);

        if (res.success) {
            toast.success('Account created! Welcome to MediBook 🎉');
            navigate(res.user.role === 'doctor' ? '/doctor' : '/patient');
        } else {
            setError(res.message || 'Registration failed. Please try again.');
        }
    };

    return (
        <div style={{ minHeight: '100vh', display: 'flex', background: 'white', fontFamily: 'Inter, sans-serif' }}>
            {/* Left Side: Solid Green Theme */}
            <div style={{
                flex: 1,
                background: '#16a34a',
                color: 'white',
                padding: '60px',
                display: 'flex',
                flexDirection: 'column',
                justifyContent: 'center',
                position: 'relative',
                overflow: 'hidden'
            }}>
                {/* Decorative Elements */}
                <div style={{ position: 'absolute', top: '-10%', right: '-5%', width: '400px', height: '400px', background: 'radial-gradient(circle, rgba(255,255,255,0.12) 0%, transparent 70%)', borderRadius: '50%' }} />

                <div style={{ position: 'relative', maxWidth: '480px' }}>
                    <div style={{ width: '60px', height: '60px', borderRadius: '16px', background: 'white', display: 'flex', alignItems: 'center', justifyContent: 'center', marginBottom: '24px', boxShadow: '0 8px 16px rgba(0,0,0,0.1)' }}>
                        <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="#16a34a" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                            <path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z" />
                        </svg>
                    </div>
                    <h1 style={{ fontSize: '3rem', fontWeight: 800, fontFamily: 'Outfit', letterSpacing: '-0.02em', marginBottom: '16px' }}>Join the Healthcare Revolution.</h1>
                    <p style={{ fontSize: '1.1rem', color: 'rgba(255,255,255,0.9)', marginBottom: '40px', lineHeight: 1.6 }}>
                        Create your account today and gain access to Sri Lanka's most advanced digital health ecosystem.
                    </p>

                    <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
                        {[
                            { title: "Safe & Secure", desc: "Your medical data is encrypted and private.", icon: "🛡️" },
                            { title: "Instant Access", desc: "Book appointments in seconds, not hours.", icon: "⚡" },
                            { title: "Global Standard", desc: "Experience world-class digital healthcare.", icon: "🌍" }
                        ].map((item, i) => (
                            <div key={i} style={{ display: 'flex', gap: '16px', background: 'rgba(255,255,255,0.1)', padding: '20px', borderRadius: '16px', backdropFilter: 'blur(10px)' }}>
                                <span style={{ fontSize: '1.5rem' }}>{item.icon}</span>
                                <div>
                                    <h4 style={{ margin: '0 0 4px 0', fontSize: '1.1rem', fontWeight: 700 }}>{item.title}</h4>
                                    <p style={{ margin: 0, fontSize: '0.9rem', color: 'rgba(255,255,255,0.8)' }}>{item.desc}</p>
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
            </div>

            {/* Right Side: Clean Form */}
            <div style={{
                flex: 1.2,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                padding: '40px',
                background: 'white'
            }}>
                <div style={{ width: '100%', maxWidth: '520px' }}>
                    <div style={{ marginBottom: '32px' }}>
                        <h3 style={{ fontSize: '2.5rem', fontWeight: 800, color: '#16a34a', fontFamily: 'Outfit', marginBottom: '8px' }}>Create Account</h3>
                        <p style={{ color: '#4b5563' }}>Join thousands of users on MediBook.</p>
                    </div>

                    {error && (
                        <div style={{ padding: '12px 16px', background: '#f0fdf4', border: '1px solid #16a34a', borderRadius: '12px', color: '#16a34a', fontSize: '0.875rem', marginBottom: '24px', display: 'flex', gap: '10px', alignItems: 'center' }}>
                            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><circle cx="12" cy="12" r="10" /><line x1="12" y1="8" x2="12" y2="12" /><line x1="12" y1="16" x2="12.01" y2="16" /></svg>
                            {error}
                        </div>
                    )}

                    <form onSubmit={handleSubmit}>
                        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '20px', marginBottom: '20px' }}>
                            <div>
                                <label style={{ display: 'block', fontSize: '0.875rem', fontWeight: 600, color: '#374151', marginBottom: '8px' }}>Full Name *</label>
                                <input
                                    placeholder="John Doe"
                                    style={{ width: '100%', padding: '14px 16px', borderRadius: '12px', border: '2px solid #e5e7eb', fontSize: '1rem', outline: 'none' }}
                                    onFocus={e => e.target.style.borderColor = '#16a34a'}
                                    onBlur={e => e.target.style.borderColor = '#e5e7eb'}
                                    value={form.name} onChange={e => setForm({ ...form, name: e.target.value })} required
                                />
                            </div>
                            <div>
                                <label style={{ display: 'block', fontSize: '0.875rem', fontWeight: 600, color: '#374151', marginBottom: '8px' }}>Phone Number</label>
                                <input
                                    placeholder="+94 77 000 0000"
                                    style={{ width: '100%', padding: '14px 16px', borderRadius: '12px', border: '2px solid #e5e7eb', fontSize: '1rem', outline: 'none' }}
                                    onFocus={e => e.target.style.borderColor = '#16a34a'}
                                    onBlur={e => e.target.style.borderColor = '#e5e7eb'}
                                    value={form.phone} onChange={e => setForm({ ...form, phone: e.target.value })}
                                />
                            </div>
                        </div>

                        <div style={{ marginBottom: '20px' }}>
                            <label style={{ display: 'block', fontSize: '0.875rem', fontWeight: 600, color: '#374151', marginBottom: '8px' }}>Email Address *</label>
                            <input
                                type="email"
                                placeholder="name@company.com"
                                style={{ width: '100%', padding: '14px 16px', borderRadius: '12px', border: '2px solid #e5e7eb', fontSize: '1rem', outline: 'none' }}
                                onFocus={e => e.target.style.borderColor = '#16a34a'}
                                onBlur={e => e.target.style.borderColor = '#e5e7eb'}
                                value={form.email} onChange={e => setForm({ ...form, email: e.target.value })} required
                            />
                        </div>

                        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '20px', marginBottom: '32px' }}>
                            <div>
                                <label style={{ display: 'block', fontSize: '0.875rem', fontWeight: 600, color: '#374151', marginBottom: '8px' }}>Password *</label>
                                <input
                                    type="password"
                                    placeholder="••••••••"
                                    style={{ width: '100%', padding: '14px 16px', borderRadius: '12px', border: '2px solid #e5e7eb', fontSize: '1rem', outline: 'none' }}
                                    onFocus={e => e.target.style.borderColor = '#16a34a'}
                                    onBlur={e => e.target.style.borderColor = '#e5e7eb'}
                                    value={form.password} onChange={e => setForm({ ...form, password: e.target.value })} required
                                />
                            </div>
                            <div>
                                <label style={{ display: 'block', fontSize: '0.875rem', fontWeight: 600, color: '#374151', marginBottom: '8px' }}>Confirm Password *</label>
                                <input
                                    type="password"
                                    placeholder="••••••••"
                                    style={{ width: '100%', padding: '14px 16px', borderRadius: '12px', border: '2px solid #e5e7eb', fontSize: '1rem', outline: 'none' }}
                                    onFocus={e => e.target.style.borderColor = '#16a34a'}
                                    onBlur={e => e.target.style.borderColor = '#e5e7eb'}
                                    value={form.confirmPassword} onChange={e => setForm({ ...form, confirmPassword: e.target.value })} required
                                />
                            </div>
                        </div>

                        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px', marginBottom: '32px' }}>
                            <button
                                type="submit"
                                disabled={loading}
                                onClick={() => setForm(prev => ({ ...prev, role: 'patient' }))}
                                style={{
                                    padding: '16px',
                                    background: '#16a34a',
                                    color: 'white',
                                    border: 'none',
                                    borderRadius: '12px',
                                    fontSize: '1rem',
                                    fontWeight: 700,
                                    cursor: 'pointer',
                                    transition: 'all 0.2s',
                                    boxShadow: '0 4px 14px rgba(22,163,74,0.3)'
                                }}
                            >
                                {loading && form.role === 'patient' ? "Registering..." : "Join as Patient"}
                            </button>
                            <button
                                type="submit"
                                disabled={loading}
                                onClick={() => setForm(prev => ({ ...prev, role: 'doctor' }))}
                                style={{
                                    padding: '16px',
                                    background: 'white',
                                    color: '#16a34a',
                                    border: '2px solid #16a34a',
                                    borderRadius: '12px',
                                    fontSize: '1rem',
                                    fontWeight: 700,
                                    cursor: 'pointer',
                                    transition: 'all 0.2s'
                                }}
                            >
                                {loading && form.role === 'doctor' ? "Registering..." : "Join as Doctor"}
                            </button>
                        </div>
                    </form>

                    <div style={{ textAlign: 'center', color: '#6b7280', fontSize: '0.875rem' }}>
                        Already have an account?{' '}
                        <Link to="/login" style={{ color: '#16a34a', fontWeight: 700, textDecoration: 'none' }}>Sign In</Link>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default Register;
