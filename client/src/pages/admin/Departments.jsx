const DEPARTMENTS = [
    { name: 'Cardiology', icon: <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z" /></svg>, doctors: 4, description: 'Heart and cardiovascular system specialists' },
    { name: 'Neurology', icon: <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M12 4.5a2.5 2.5 0 0 0-4.96-.44 2.5 2.5 0 0 0-1.54 4.44 2.5 2.5 0 0 0 .5 4.5 2.5 2.5 0 0 0 4 2 2.5 2.5 0 0 0 4 0 2.5 2.5 0 0 0 4-2 2.5 2.5 0 0 0 .5-4.5 2.5 2.5 0 0 0-1.54-4.44A2.5 2.5 0 0 0 12 4.5z" /></svg>, doctors: 3, description: 'Brain and nervous system disorders' },
    { name: 'Dermatology', icon: <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M4.8 2.3A.3.3 0 1 0 5 2H4a2 2 0 0 0-2 2v5a6 6 0 0 0 6 6 6 6 0 0 0 6-6V4a2 2 0 0 0-2-2h-1" /><path d="M8 15v1a6 6 0 0 0 6 6 6 6 0 0 0 6-6v-4" /></svg>, doctors: 5, description: 'Skin, hair, and nail conditions' },
    { name: 'Pediatrics', icon: <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="10" /><path d="M8 14s1.5 2 4 2 4-2 4-2" /><line x1="9" y1="9" x2="9.01" y2="9" /><line x1="15" y1="9" x2="15.01" y2="9" /></svg>, doctors: 6, description: 'Child healthcare and development' },
    { name: 'Orthopedics', icon: <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M12 2v20M2 12h20M7 7l10 10M17 7L7 17" /></svg>, doctors: 4, description: 'Bone, joint, and musculoskeletal care' },
    { name: 'General Medicine', icon: <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z" /><path d="M12 11h4M12 16h4M8 11h.01M8 16h.01" /></svg>, doctors: 8, description: 'Primary care and general health' },
    { name: 'Ophthalmology', icon: <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z" /><circle cx="12" cy="12" r="3" /></svg>, doctors: 2, description: 'Eye care and vision disorders' },
    { name: 'ENT', icon: <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M12 14v7M16 14v4a2 2 0 0 1-2 2h-4a2 2 0 0 1-2-2v-4" /><path d="M4 14c0-4.42 3.58-8 8-8s8 3.58 8 8" /></svg>, doctors: 3, description: 'Ear, nose and throat disorders' },
    { name: 'Gynecology', icon: <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="8" r="4" /><path d="M12 12v10M9 19h6" /></svg>, doctors: 4, description: "Women's health and reproductive care" },
    { name: 'Oncology', icon: <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M12 21a9 9 0 1 1 0-18 9 9 0 0 1 0 18Z" /><path d="M12 7v10M7 12h10" /></svg>, doctors: 2, description: 'Cancer diagnosis and treatment' },
    { name: 'Psychiatry', icon: <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M12 2a10 10 0 1 0 10 10A10 10 0 0 0 12 2zm0 18a8 8 0 1 1 8-8 8 8 0 0 1-8 8z" /><path d="M12 6v6l4 2" /></svg>, doctors: 3, description: 'Mental health and psychiatric care' },
    { name: 'Radiology', icon: <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" /><circle cx="12" cy="12" r="3" /></svg>, doctors: 2, description: 'Medical imaging and diagnostics' },
];

const colors = ['#0ea5e9', '#6366f1', '#10b981', '#f59e0b', '#ef4444', '#8b5cf6', '#06b6d4', '#ec4899', '#14b8a6', '#f97316', '#84cc16', '#a78bfa'];

const AdminDepartments = () => (
    <div>
        <div className="page-header"><h1>🏬 Hospital Departments</h1><span style={{ color: 'var(--text-muted)' }}>{DEPARTMENTS.length} departments</span></div>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(260px, 1fr))', gap: 18 }}>
            {DEPARTMENTS.map((dept, i) => (
                <div key={dept.name} className="card" style={{ borderTop: `3px solid ${colors[i % colors.length]}`, cursor: 'pointer' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 14, marginBottom: 12 }}>
                        <div style={{ width: 48, height: 48, borderRadius: 12, background: `${colors[i % colors.length]}20`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '1.4rem', flexShrink: 0 }}>{dept.icon}</div>
                        <div>
                            <h3 style={{ fontWeight: 700, fontSize: '1rem' }}>{dept.name}</h3>
                            <p style={{ color: colors[i % colors.length], fontWeight: 600, fontSize: '0.8rem' }}>{dept.doctors} Doctors</p>
                        </div>
                    </div>
                    <p style={{ color: 'var(--text-muted)', fontSize: '0.85rem', lineHeight: 1.5 }}>{dept.description}</p>
                    <div style={{ marginTop: 14, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                        <div style={{ flex: 1, height: 4, background: 'var(--bg)', borderRadius: 4, overflow: 'hidden', marginRight: 12 }}>
                            <div style={{ height: '100%', width: `${(dept.doctors / 10) * 100}%`, background: colors[i % colors.length], borderRadius: 4 }} />
                        </div>
                        <span style={{ color: 'var(--text-dim)', fontSize: '0.78rem' }}>Capacity</span>
                    </div>
                </div>
            ))}
        </div>
    </div>
);

export default AdminDepartments;
