import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import toast from 'react-hot-toast';

const Login = () => {
    const { login } = useAuth();
    const navigate = useNavigate();
    const [form, setForm] = useState({ email: '', password: '' });
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError(''); setLoading(true);
        const res = await login(form.email, form.password);
        setLoading(false);
        if (res.success) {
            toast.success(`Welcome back, ${res.user.name}!`);
            const roleRoutes = {
                admin: '/admin',
                doctor: '/doctor',
                pharmacist: '/pharmacist/orders',
                patient: '/patient'
            };
            navigate(roleRoutes[res.user.role] || '/patient');
        } else { setError(res.message); }
    };

    const features = [
        {
            title: "Expert Appointments",
            desc: "Book with top specialists instantly.",
            icon: <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M4.8 2.3A.3.3 0 1 0 5 2H4a2 2 0 0 0-2 2v5a6 6 0 0 0 6 6 6 6 0 0 0 6-6V4a2 2 0 0 0-2-2h-1" /><circle cx="20" cy="10" r="2" /></svg>
        },
        {
            title: "Telemedicine",
            desc: "Video consult from anywhere.",
            icon: <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="m22 8-6 4 6 4V8Z" /><rect x="2" y="6" width="14" height="12" rx="2" ry="2" /></svg>
        },
        {
            title: "AI Health Assistant",
            desc: "Smart symptom checker & guidance.",
            icon: <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="m12 3 1.912 5.886L20 10.8l-6.088 1.914L12 18.6l-1.912-5.886L4 10.8l6.088-1.914L12 3z" /></svg>
        },
        {
            title: "Medicine Shop",
            desc: "LKR Delivery to your doorstep.",
            icon: <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M6 2 3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4Z" /><path d="M3 6h18" /><path d="M16 10a4 4 0 0 1-8 0" /></svg>
        },
        {
            title: "Health Vitals",
            desc: "Real-time vitals monitoring.",
            icon: <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><polyline points="22 12 18 12 15 21 9 3 6 12 2 12" /></svg>
        },
        {
            title: "Medical Records",
            desc: "Secure digital health vault.",
            icon: <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8Z" /><path d="M14 2v6h6" /></svg>
        }
    ];

    return (
        <div style={{ minHeight: '100vh', display: 'flex', background: 'white', fontFamily: 'Inter, sans-serif' }}>
            <style>
                {`
                    @keyframes float {
                        0% { transform: translate(0, 0); }
                        50% { transform: translate(-20px, 30px); }
                        100% { transform: translate(0, 0); }
                    }
                    @keyframes pulse {
                        0% { opacity: 0.1; transform: scale(1); }
                        50% { opacity: 0.3; transform: scale(1.1); }
                        100% { opacity: 0.1; transform: scale(1); }
                    }
                `}
            </style>

            {/* Left Side: "Live" Green Feature Showcase */}
            <div style={{
                flex: 1.2,
                background: 'linear-gradient(135deg, #059669 0%, #16a34a 100%)',
                color: 'white',
                padding: '60px',
                display: 'flex',
                flexDirection: 'column',
                justifyContent: 'center',
                position: 'relative',
                overflow: 'hidden'
            }}>
                {/* Animated Background Elements */}
                <div style={{
                    position: 'absolute', top: '-10%', right: '-5%', width: '600px', height: '600px',
                    background: 'radial-gradient(circle, rgba(255,255,255,0.15) 0%, transparent 60%)',
                    borderRadius: '50%', animation: 'pulse 8s infinite ease-in-out'
                }} />
                <div style={{
                    position: 'absolute', bottom: '10%', left: '-10%', width: '400px', height: '400px',
                    background: 'rgba(255,255,255,0.05)', borderRadius: '40px',
                    transform: 'rotate(45deg)', animation: 'float 12s infinite ease-in-out'
                }} />

                <div style={{ position: 'relative', maxWidth: '600px' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '24px' }}>
                        <div style={{ padding: '10px', background: 'white', borderRadius: '12px', boxShadow: '0 8px 16px rgba(0,0,0,0.1)' }}>
                            <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="#16a34a" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                                <path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z" />
                            </svg>
                        </div>
                        <h1 style={{ fontSize: '2.5rem', fontWeight: 800, fontFamily: 'Outfit', letterSpacing: '-0.02em', margin: 0, color: 'white' }}>
                            MediBook
                        </h1>
                    </div>

                    <h2 style={{ fontSize: '2.8rem', lineHeight: 1.2, fontWeight: 800, marginBottom: '20px', fontFamily: 'Outfit', color: 'white' }}>
                        The Future of Healthcare is <span style={{ textDecoration: 'underline', textDecorationColor: 'rgba(255,255,255,0.4)', textUnderlineOffset: '8px' }}>Live</span>.
                    </h2>
                    <p style={{ fontSize: '1.1rem', color: 'rgba(255,255,255,0.9)', marginBottom: '48px', lineHeight: 1.6 }}>
                        Experience Sri Lanka's most dynamic health platform. Connect with doctors and pharmacies in real-time.
                    </p>

                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '32px' }}>
                        {features.map((f, i) => (
                            <div key={i} style={{
                                display: 'flex', gap: '16px', alignItems: 'flex-start',
                                padding: '16px', borderRadius: '14px', background: 'rgba(255,255,255,0.05)',
                                backdropFilter: 'blur(5px)', border: '1px solid rgba(255,255,255,0.1)'
                            }}>
                                <div style={{ color: 'white', flexShrink: 0, background: '#16a34a', padding: '8px', borderRadius: '10px', boxShadow: '0 4px 10px rgba(0,0,0,0.1)' }}>{f.icon}</div>
                                <div>
                                    <h4 style={{ margin: '0 0 4px 0', fontSize: '1rem', fontWeight: 700, color: 'white' }}>{f.title}</h4>
                                    <p style={{ margin: 0, fontSize: '0.85rem', color: 'rgba(255,255,255,0.8)' }}>{f.desc}</p>
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
            </div>

            {/* Right Side: Clean White Login Form */}
            <div style={{
                flex: 0.8,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                padding: '40px',
                background: 'white'
            }}>
                <div style={{ width: '100%', maxWidth: '400px' }}>
                    <div style={{ marginBottom: '40px' }}>
                        <div style={{ display: 'inline-block', padding: '6px 12px', background: '#f0fdf4', borderRadius: '20px', fontSize: '0.75rem', fontWeight: 700, color: '#16a34a', textTransform: 'uppercase', marginBottom: '12px', letterSpacing: '0.05em' }}>
                            Secure Portal
                        </div>
                        <h3 style={{ fontSize: '2.5rem', fontWeight: 800, color: '#16a34a', fontFamily: 'Outfit', marginBottom: '8px', letterSpacing: '-0.02em' }}>Sign In</h3>
                        <p style={{ color: '#4b5563', fontSize: '1rem' }}>Welcome back! Control your health ecosystem.</p>
                    </div>

                    {error && (
                        <div style={{ padding: '12px 16px', background: '#f0fdf4', border: '1px solid #16a34a', borderRadius: '12px', color: '#16a34a', fontSize: '0.875rem', marginBottom: '24px', display: 'flex', gap: '10px', alignItems: 'center' }}>
                            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><circle cx="12" cy="12" r="10" /><line x1="12" y1="8" x2="12" y2="12" /><line x1="12" y1="16" x2="12.01" y2="16" /></svg>
                            {error}
                        </div>
                    )}

                    <form onSubmit={handleSubmit}>
                        <div style={{ marginBottom: '20px' }}>
                            <label style={{ display: 'block', fontSize: '0.875rem', fontWeight: 600, color: '#374151', marginBottom: '8px' }}>Email Address</label>
                            <input
                                type="email"
                                placeholder="name@company.com"
                                style={{ width: '100%', padding: '16px', borderRadius: '14px', border: '2px solid #e5e7eb', fontSize: '1rem', transition: 'all 0.2s', outline: 'none' }}
                                onFocus={e => e.target.style.borderColor = '#16a34a'}
                                onBlur={e => e.target.style.borderColor = '#e5e7eb'}
                                value={form.email}
                                onChange={e => setForm({ ...form, email: e.target.value })}
                                required
                            />
                        </div>

                        <div style={{ marginBottom: '28px' }}>
                            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '8px' }}>
                                <label style={{ fontSize: '0.875rem', fontWeight: 600, color: '#374151' }}>Password</label>
                                <Link to="/forgot-password" style={{ fontSize: '0.875rem', color: '#16a34a', fontWeight: 600, textDecoration: 'none' }}>Forgot password?</Link>
                            </div>
                            <input
                                type="password"
                                placeholder="••••••••"
                                style={{ width: '100%', padding: '16px', borderRadius: '14px', border: '2px solid #e5e7eb', fontSize: '1rem', transition: 'all 0.2s', outline: 'none' }}
                                onFocus={e => e.target.style.borderColor = '#16a34a'}
                                onBlur={e => e.target.style.borderColor = '#e5e7eb'}
                                value={form.password}
                                onChange={e => setForm({ ...form, password: e.target.value })}
                                required
                            />
                        </div>

                        <button
                            type="submit"
                            disabled={loading}
                            style={{
                                width: '100%',
                                padding: '18px',
                                background: '#16a34a',
                                color: 'white',
                                border: 'none',
                                borderRadius: '14px',
                                fontSize: '1.1rem',
                                fontWeight: 700,
                                cursor: 'pointer',
                                transition: 'all 0.2s',
                                display: 'flex',
                                alignItems: 'center',
                                justifyContent: 'center',
                                gap: '10px',
                                boxShadow: '0 10px 20px rgba(22,163,74,0.2)'
                            }}
                            onMouseEnter={e => { e.target.style.background = '#059669'; e.target.style.transform = 'translateY(-2px)'; }}
                            onMouseLeave={e => { e.target.style.background = '#16a34a'; e.target.style.transform = 'translateY(0)'; }}
                        >
                            {loading ? (
                                <><span className="spinner" style={{ width: '20px', height: '20px', borderTopColor: 'white' }} /> Connecting...</>
                            ) : (
                                <>Enter Dashboard <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><line x1="5" y1="12" x2="19" y2="12" /><polyline points="12 5 19 12 12 19" /></svg></>
                            )}
                        </button>
                    </form>

                    <div style={{ textAlign: 'center', marginTop: '36px', color: '#6b7280', fontSize: '0.9rem' }}>
                        New to MediBook?{' '}
                        <Link to="/register" style={{ color: '#16a34a', fontWeight: 800, textDecoration: 'none' }}>Start Now</Link>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default Login;
