import { useState, useEffect } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import API from '../services/api';

/* ── Professional Lucide-style SVG Icons ── */
const Icon = ({ name, size = 18 }) => {
    const icons = {
        dashboard: <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect x="3" y="3" width="7" height="7" rx="1.5" /><rect x="14" y="3" width="7" height="7" rx="1.5" /><rect x="3" y="14" width="7" height="7" rx="1.5" /><rect x="14" y="14" width="7" height="7" rx="1.5" /></svg>,
        stethoscope: <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M4.8 2.3A.3.3 0 1 0 5 2H4a2 2 0 0 0-2 2v5a6 6 0 0 0 6 6 6 6 0 0 0 6-6V4a2 2 0 0 0-2-2h-1" /><path d="M8 15v1a6 6 0 0 0 6 6 6 6 0 0 0 6-6v-4" /><circle cx="20" cy="10" r="2" /></svg>,
        calendar: <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect x="3" y="4" width="18" height="18" rx="2" /><path d="M16 2v4M8 2v4M3 10h18" /><circle cx="8" cy="15" r="1" fill="currentColor" /><circle cx="12" cy="15" r="1" fill="currentColor" /><circle cx="16" cy="15" r="1" fill="currentColor" /></svg>,
        file: <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8Z" /><path d="M14 2v6h6" /><path d="M9 13h6M9 17h4" /></svg>,
        user: <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="8" r="4" /><path d="M4 20c0-4 3.6-7 8-7s8 3 8 7" /></svg>,
        users: <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2" /><circle cx="9" cy="7" r="4" /><path d="M22 21v-2a4 4 0 0 0-3-3.87M16 3.13a4 4 0 0 1 0 7.75" /></svg>,
        dollar: <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><line x1="12" y1="2" x2="12" y2="22" /><path d="M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6" /></svg>,
        clock: <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="10" /><polyline points="12 6 12 12 16 14" /></svg>,
        building: <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z" /><polyline points="9 22 9 12 15 12 15 22" /></svg>,
        chart: <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M3 3v18h18" /><path d="m19 9-5 5-4-4-3 3" /></svg>,
        logout: <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4" /><polyline points="16 17 21 12 16 7" /><line x1="21" y1="12" x2="9" y2="12" /></svg>,
        message: <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z" /></svg>,
        activity: <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><polyline points="22 12 18 12 15 21 9 3 6 12 2 12" /></svg>,
        sparkles: <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="m12 3 1.912 5.886L20 10.8l-6.088 1.914L12 18.6l-1.912-5.886L4 10.8l6.088-1.914L12 3z" /><path d="m5 3 1 3 3 1-3 1-1 3-1-3-3-1 3-1 1-3z" /><path d="m17 17 1 3 3 1-3 1-1 3-1-3-3-1 3-1 1-3z" /></svg>,
        folder: <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M4 20h16a2 2 0 0 0 2-2V8a2 2 0 0 0-2-2h-7.93a2 2 0 0 1-1.66-.9l-.82-1.2A2 2 0 0 0 7.93 3H4a2 2 0 0 0-2 2v13c0 1.1.9 2 2 2Z" /></svg>,
        shop: <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M6 2 3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4Z" /><path d="M3 6h18" /><path d="M16 10a4 4 0 0 1-8 0" /></svg>,
    };
    return icons[name] ?? null;
};

const menuConfig = {
    patient: [
        { label: 'Dashboard', icon: 'dashboard', path: '/patient' },
        { label: 'Find Doctors', icon: 'stethoscope', path: '/patient/doctors' },
        { label: 'Appointments', icon: 'calendar', path: '/patient/appointments' },
        { label: 'Prescriptions', icon: 'file', path: '/patient/prescriptions' },
        { label: 'Health Vitals', icon: 'activity', path: '/patient/vitals' },
        { label: 'AI Health Assistant', icon: 'sparkles', path: '/patient/ai-assistant' },
        { label: 'Medical Reports', icon: 'folder', path: '/patient/medical-reports' },
        { label: 'Medicine Shop', icon: 'shop', path: '/patient/medicine-shop' },
        { label: 'Pharmacy Orders', icon: 'calendar', path: '/patient/pharmacy-orders' },
        { label: 'Messages', icon: 'message', path: '/patient/messages' },
        { label: 'My Profile', icon: 'user', path: '/patient/profile' },
    ],
    doctor: [
        { label: 'Dashboard', icon: 'dashboard', path: '/doctor' },
        { label: 'Appointments', icon: 'calendar', path: '/doctor/appointments' },
        { label: 'Messages', icon: 'message', path: '/doctor/messages' },
        { label: 'Manage Slots', icon: 'clock', path: '/doctor/slots' },
        { label: 'Earnings', icon: 'chart', path: '/doctor/earnings' },
        { label: 'My Profile', icon: 'user', path: '/doctor/profile' },
    ],
    pharmacist: [
        { label: 'Manage Orders', icon: 'shop', path: '/pharmacist/orders' },
        { label: 'Inventory', icon: 'sparkles', path: '/pharmacist/inventory' },
        { label: 'My Profile', icon: 'user', path: '/pharmacist/profile' },
    ],
    admin: [
        { label: 'Dashboard', icon: 'dashboard', path: '/admin' },
        { label: 'Doctors', icon: 'stethoscope', path: '/admin/doctors' },
        { label: 'Patients', icon: 'users', path: '/admin/patients' },
        { label: 'Appointments', icon: 'calendar', path: '/admin/appointments' },
        { label: 'Revenue', icon: 'dollar', path: '/admin/revenue' },
        { label: 'Pharmacies', icon: 'shop', path: '/admin/pharmacies' },
        { label: 'Departments', icon: 'building', path: '/admin/departments' },
    ],
};

const roleStyles = {
    patient: { color: '#10b981', bg: 'rgba(16,185,129,0.1)' },
    doctor: { color: '#0ea5e9', bg: 'rgba(14,165,233,0.1)' },
    admin: { color: '#8b5cf6', bg: 'rgba(139,92,246,0.1)' },
};

export default function Sidebar() {
    const { user, logout } = useAuth();
    const location = useLocation();
    const navigate = useNavigate();
    const [collapsed, setCollapsed] = useState(false);
    const [isHovered, setIsHovered] = useState(null);

    if (!user) return null;

    const menu = menuConfig[user.role] || [];
    const roleStyle = roleStyles[user.role] || roleStyles.patient;
    const initials = user.name?.split(' ').map(n => n[0]).join('').slice(0, 2).toUpperCase();

    const isActive = (path) =>
        path === `/${user.role}` ? location.pathname === path : location.pathname.startsWith(path);

    return (
        <aside style={{
            width: collapsed ? 84 : 280,
            height: '100vh',
            position: 'sticky',
            top: 0,
            backgroundColor: 'rgba(255, 255, 255, 0.85)',
            backdropFilter: 'blur(12px)',
            WebkitBackdropFilter: 'blur(12px)',
            borderRight: '1px solid rgba(0, 0, 0, 0.06)',
            display: 'flex',
            flexDirection: 'column',
            transition: 'all 0.4s cubic-bezier(0.4, 0, 0.2, 1)',
            zIndex: 1000,
            overflow: 'hidden',
            boxShadow: '4px 0 24px rgba(0,0,0,0.02)',
        }}>
            {/* ── Brand / Logo Area ─────────────────── */}
            <div style={{
                height: 80,
                display: 'flex',
                alignItems: 'center',
                padding: collapsed ? '0 18px' : '0 24px',
                gap: 14,
                marginBottom: 10,
            }}>
                <div style={{
                    width: 44,
                    height: 44,
                    borderRadius: 14,
                    background: 'linear-gradient(135deg, #10b981 0%, #059669 100%)',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    boxShadow: '0 8px 16px rgba(16,185,129,0.25)',
                    flexShrink: 0,
                }}>
                    <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="#fff" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                        <path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z" />
                    </svg>
                </div>
                {!collapsed && (
                    <div style={{ flex: 1, whiteSpace: 'nowrap', overflow: 'hidden' }}>
                        <h1 style={{
                            fontSize: '1.25rem',
                            fontWeight: 800,
                            color: '#111827',
                            margin: 0,
                            fontFamily: 'Outfit, sans-serif',
                            letterSpacing: '-0.02em',
                        }}>
                            Medi<span style={{ color: '#10b981' }}>Book</span>
                        </h1>
                        <p style={{
                            fontSize: '0.65rem',
                            color: '#6b7280',
                            margin: 0,
                            fontWeight: 600,
                            textTransform: 'uppercase',
                            letterSpacing: '0.1em'
                        }}>Smart Healthcare</p>
                    </div>
                )}
            </div>

            {/* ── Sidebar Navigation ───────────────── */}
            <div style={{ flex: 1, padding: '0 12px', overflowY: 'auto', overflowX: 'hidden' }}>
                <div style={{ marginBottom: 20 }}>
                    {!collapsed && (
                        <span style={{
                            fontSize: '0.7rem',
                            fontWeight: 700,
                            color: '#9ca3af',
                            paddingLeft: 12,
                            marginBottom: 12,
                            display: 'block',
                            textTransform: 'uppercase',
                            letterSpacing: '0.05em'
                        }}>Main Menu</span>
                    )}

                    {menu.map((item, idx) => {
                        const active = isActive(item.path);
                        const hovered = isHovered === idx;

                        return (
                            <Link
                                key={item.path}
                                to={item.path}
                                onMouseEnter={() => setIsHovered(idx)}
                                onMouseLeave={() => setIsHovered(null)}
                                style={{
                                    display: 'flex',
                                    alignItems: 'center',
                                    gap: 14,
                                    padding: '12px',
                                    borderRadius: 12,
                                    marginBottom: 6,
                                    textDecoration: 'none',
                                    transition: 'all 0.3s cubic-bezier(0.4, 0, 0.2, 1)',
                                    background: active
                                        ? 'linear-gradient(90deg, #10b981 0%, #059669 100%)'
                                        : hovered ? 'rgba(16, 185, 129, 0.05)' : 'transparent',
                                    boxShadow: active ? '0 4px 12px rgba(16,185,129,0.2)' : 'none',
                                    transform: hovered && !active ? 'translateX(4px)' : 'none',
                                }}
                            >
                                <div style={{
                                    color: active ? '#fff' : hovered ? '#10b981' : '#6b7280',
                                    display: 'flex',
                                    alignItems: 'center',
                                    justifyContent: 'center',
                                    transition: 'color 0.3s ease',
                                    width: 24,
                                }}>
                                    <Icon name={item.icon} size={20} />
                                </div>
                                {!collapsed && (
                                    <span style={{
                                        fontSize: '0.9rem',
                                        fontWeight: active ? 700 : 500,
                                        color: active ? '#fff' : hovered ? '#10b981' : '#374151',
                                        whiteSpace: 'nowrap',
                                    }}>
                                        {item.label}
                                    </span>
                                )}
                            </Link>
                        );
                    })}
                </div>
            </div>

            {/* ── User & Logout Profile Area ──────── */}
            <div style={{ padding: '20px 12px', borderTop: '1px solid rgba(0,0,0,0.05)' }}>
                {!collapsed ? (
                    <div style={{
                        background: '#f9fafb',
                        borderRadius: 16,
                        padding: '12px',
                        display: 'flex',
                        alignItems: 'center',
                        gap: 12,
                        marginBottom: 12,
                        border: '1px solid #f3f4f6',
                    }}>
                        <div style={{
                            width: 40,
                            height: 40,
                            borderRadius: 10,
                            background: roleStyle.bg,
                            color: roleStyle.color,
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            fontWeight: 800,
                            fontSize: '0.85rem',
                            border: `1px solid ${roleStyle.color}22`,
                        }}>
                            {user.profileImage ? (
                                <img src={`${API.defaults.baseURL.replace('/api', '')}${user.profileImage}`} alt={user.name} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                            ) : initials}
                        </div>
                        <div style={{ flex: 1, overflow: 'hidden' }}>
                            <p style={{
                                margin: 0,
                                fontSize: '0.85rem',
                                fontWeight: 700,
                                color: '#111827',
                                overflow: 'hidden',
                                textOverflow: 'ellipsis',
                                whiteSpace: 'nowrap'
                            }}>{user.name}</p>
                            <p style={{
                                margin: 0,
                                fontSize: '0.7rem',
                                color: roleStyle.color,
                                fontWeight: 700,
                                textTransform: 'capitalize'
                            }}>{user.role}</p>
                        </div>
                    </div>
                ) : (
                    <div style={{ display: 'flex', justifyContent: 'center', marginBottom: 12 }}>
                        <div style={{
                            width: 44,
                            height: 44,
                            borderRadius: 12,
                            background: roleStyle.bg,
                            color: roleStyle.color,
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            fontWeight: 800,
                            overflow: 'hidden',
                        }}>
                            {user.profileImage ? (
                                <img src={`${API.defaults.baseURL.replace('/api', '')}${user.profileImage}`} alt={user.name} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                            ) : initials}
                        </div>
                    </div>
                )}

                <button
                    onClick={() => { logout(); navigate('/login'); }}
                    onMouseEnter={() => setIsHovered('logout')}
                    onMouseLeave={() => setIsHovered(null)}
                    style={{
                        width: '100%',
                        padding: '12px',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: collapsed ? 'center' : 'flex-start',
                        gap: 14,
                        border: 'none',
                        borderRadius: 12,
                        background: isHovered === 'logout' ? '#fef2f2' : 'transparent',
                        color: isHovered === 'logout' ? '#ef4444' : '#6b7280',
                        cursor: 'pointer',
                        transition: 'all 0.3s ease',
                    }}
                >
                    <Icon name="logout" size={20} />
                    {!collapsed && <span style={{ fontSize: '0.9rem', fontWeight: 600 }}>Sign Out</span>}
                </button>
            </div>

            {/* ── Collapse Toggle ──────────────────── */}
            <button
                onClick={() => setCollapsed(!collapsed)}
                style={{
                    position: 'absolute',
                    bottom: 24,
                    right: -12,
                    width: 24,
                    height: 24,
                    borderRadius: '50%',
                    background: '#fff',
                    border: '1px solid #e5e7eb',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    cursor: 'pointer',
                    boxShadow: '0 2px 8px rgba(0,0,0,0.08)',
                    zIndex: 10,
                    transition: 'all 0.3s ease',
                    opacity: 0.8,
                }}
                onMouseEnter={e => { e.currentTarget.style.opacity = '1'; e.currentTarget.style.transform = 'scale(1.1)'; }}
                onMouseLeave={e => { e.currentTarget.style.opacity = '0.8'; e.currentTarget.style.transform = 'scale(1)'; }}
            >
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#6b7280" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" style={{ transform: collapsed ? 'rotate(180deg)' : 'none' }}>
                    <polyline points="15 18 9 12 15 6" />
                </svg>
            </button>
        </aside>
    );
}
