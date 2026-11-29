import { useEffect, useRef, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import API from '../services/api';

const VideoCall = () => {
    const { appointmentId } = useParams();
    const { user } = useAuth();
    const navigate = useNavigate();
    const jitsiContainerRef = useRef(null);
    const [appointment, setAppointment] = useState(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchAppointment = async () => {
            try {
                // Try fetching as doctor first
                const docRes = await API.get('/appointments/doctor');
                let appt = docRes.data.appointments.find(a => a._id === appointmentId);

                if (!appt) {
                    // Try fetching as patient
                    const patRes = await API.get('/appointments/patient');
                    appt = patRes.data.appointments.find(a => a._id === appointmentId);
                }

                if (appt) setAppointment(appt);
            } catch (err) {
                console.error('Failed to fetch appointment for video call', err);
            } finally {
                setLoading(false);
            }
        };
        fetchAppointment();
    }, [appointmentId]);

    useEffect(() => {
        if (loading) return;

        const script = document.createElement('script');
        script.src = 'https://meet.jit.si/external_api.js';
        script.async = true;
        script.onload = () => {
            const domain = 'meet.jit.si';
            const options = {
                roomName: appointment?.meetingLink || `medibook-${appointmentId}`,
                width: '100%',
                height: '100%',
                parentNode: jitsiContainerRef.current,
                userInfo: {
                    displayName: user?.name || 'User',
                    email: user?.email || '',
                },
            };
            const api = new window.JitsiMeetExternalAPI(domain, options);
            api.addEventListeners({
                readyToClose: () => navigate(-1),
                videoConferenceLeft: () => navigate(-1),
            });
        };
        document.body.appendChild(script);
        return () => { try { document.body.removeChild(script); } catch (e) { } };
    }, [loading, appointment, user, navigate, appointmentId]);

    if (loading) return <div className="empty-state"><span className="spinner" /></div>;

    return (
        <div style={{ height: '100vh', width: '100%', background: '#000', position: 'fixed', inset: 0, zIndex: 9999 }}>
            <div ref={jitsiContainerRef} style={{ height: '100%', width: '100%' }} />
            <button
                onClick={() => navigate(-1)}
                style={{ position: 'absolute', top: 20, left: 20, zIndex: 100, background: 'rgba(0,0,0,0.5)', color: '#fff', padding: '10px 20px', borderRadius: 8, border: '1px solid rgba(255,255,255,0.2)', fontWeight: 600 }}
            >
                ← Exit Call
            </button>
        </div>
    );
};

export default VideoCall;
