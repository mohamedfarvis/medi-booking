import { useState, useRef, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import API from '../../services/api';
import toast from 'react-hot-toast';

const AIAssistant = () => {
    const [input, setInput] = useState('');
    const [analyzing, setAnalyzing] = useState(false);
    const [result, setResult] = useState(null);
    const [isListening, setIsListening] = useState(false);
    const navigate = useNavigate();
    const chatEndRef = useRef(null);
    const recognitionRef = useRef(null);

    const scrollToBottom = () => {
        chatEndRef.current?.scrollIntoView({ behavior: "smooth" });
    };

    useEffect(() => {
        scrollToBottom();
    }, [result, analyzing]);

    // Initialize Web Speech API
    useEffect(() => {
        const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
        if (SpeechRecognition) {
            recognitionRef.current = new SpeechRecognition();
            recognitionRef.current.continuous = true;
            recognitionRef.current.interimResults = true;
            recognitionRef.current.lang = 'en-US';

            recognitionRef.current.onresult = (event) => {
                let transcript = '';
                for (let i = event.resultIndex; i < event.results.length; i++) {
                    transcript += event.results[i][0].transcript;
                }
                setInput(transcript);
            };

            recognitionRef.current.onerror = (event) => {
                console.error('Speech recognition error:', event.error);
                setIsListening(false);
                if (event.error === 'not-allowed') {
                    toast.error('Microphone access denied. Please enable it in browser settings.');
                } else {
                    toast.error('Voice recording failed. Please try again.');
                }
            };

            recognitionRef.current.onend = () => {
                setIsListening(false);
            };
        }
    }, []);

    const toggleListening = () => {
        if (!recognitionRef.current) {
            return toast.error('Speech recognition is not supported in this browser.');
        }

        if (isListening) {
            recognitionRef.current.stop();
            setIsListening(false);
        } else {
            try {
                recognitionRef.current.start();
                setIsListening(true);
                toast.success('Listening... speak now');
            } catch (err) {
                console.error('Start error:', err);
            }
        }
    };

    const handleAnalyze = async (e) => {
        if (e) e.preventDefault();
        if (!input.trim() || input.length < 5) {
            return toast.error('Please describe your symptoms in more detail');
        }

        if (isListening) {
            recognitionRef.current.stop();
            setIsListening(false);
        }

        setAnalyzing(true);
        setResult(null);

        try {
            const { data } = await API.post('/ai/analyze', { symptoms: input });
            // Simulate AI "thinking" for premium feel
            setTimeout(() => {
                setResult(data);
                setAnalyzing(false);
            }, 2000);
        } catch (err) {
            toast.error('AI Analysis failed. Please try again.');
            setAnalyzing(false);
        }
    };

    const reset = () => {
        setInput('');
        setResult(null);
        if (isListening) {
            recognitionRef.current.stop();
            setIsListening(false);
        }
    };

    return (
        <div style={{ maxWidth: 1000, margin: '0 auto', paddingBottom: 40 }}>
            <div className="page-header">
                <h1>
                    <span style={{ fontSize: '1.5rem' }}>✨</span>
                    AI Health Assistant
                </h1>
                <p style={{ color: 'var(--text-dim)', fontSize: '0.9rem', marginTop: 4 }}>
                    Describe how you feel, and our AI will guide you to the right specialist.
                </p>
            </div>

            {!result && !analyzing && (
                <div className="card" style={{ padding: '60px 40px', textAlign: 'center', background: 'linear-gradient(135deg, #ffffff 0%, #f8fdf9 100%)', border: '1px solid #e2e8f0', borderRadius: 24 }}>
                    <div style={{ marginBottom: 30 }}>
                        <div style={{
                            width: 80, height: 80, background: 'var(--primary-xlight)', borderRadius: '50%',
                            display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto',
                            boxShadow: '0 10px 25px rgba(22,163,74,0.1)'
                        }}>
                            <svg width="40" height="40" viewBox="0 0 24 24" fill="none" stroke="var(--primary)" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M12 2a10 10 0 1 0 10 10H12V2z" /><path d="M12 12L2.1 12.1" /><path d="m11 22 1-10 10 1" /><path d="m22 2-10 10" /></svg>
                        </div>
                    </div>
                    <h2 style={{ fontSize: '1.8rem', fontWeight: 800, color: 'var(--text)', marginBottom: 12 }}>How can I help you today?</h2>
                    <p style={{ color: 'var(--text-muted)', marginBottom: 40, maxWidth: 500, margin: '0 auto 40px' }}>
                        I can analyze your symptoms and recommend the best doctors for your specific needs. Try saying "I have a sharp pain in my chest" or "My skin is very itchy".
                    </p>

                    <form onSubmit={handleAnalyze} style={{ maxWidth: 600, margin: '0 auto', position: 'relative' }}>
                        <div style={{ position: 'relative' }}>
                            <textarea
                                className="form-control"
                                placeholder={isListening ? "Listening..." : "Type or speak your symptoms here..."}
                                style={{
                                    height: 140, padding: '20px 24px', paddingRight: '120px', borderRadius: 20, fontSize: '1.1rem',
                                    boxShadow: '0 4px 20px rgba(0,0,0,0.05)', border: isListening ? '2px solid var(--primary)' : '1.5px solid #e2e8f0',
                                    resize: 'none', transition: 'all 0.3s ease'
                                }}
                                value={input}
                                onChange={e => setInput(e.target.value)}
                            />

                            {/* Voice Button */}
                            <button
                                type="button"
                                onClick={toggleListening}
                                style={{
                                    position: 'absolute', right: 70, bottom: 12, width: 44, height: 44,
                                    borderRadius: 12, border: 'none',
                                    background: isListening ? 'var(--danger)' : 'var(--bg-alt)',
                                    color: isListening ? '#fff' : 'var(--text-muted)',
                                    display: 'flex', alignItems: 'center', justifyContent: 'center',
                                    cursor: 'pointer', transition: 'all 0.2s ease',
                                    boxShadow: isListening ? '0 0 15px rgba(239,68,68,0.4)' : 'none'
                                }}
                                title={isListening ? "Stop Recording" : "Speak Symptoms"}
                            >
                                {isListening ? (
                                    <div className="pulse-mic">
                                        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><path d="M12 2a3 3 0 0 0-3 3v7a3 3 0 0 0 6 0V5a3 3 0 0 0-3-3Z" /><path d="M19 10v2a7 7 0 0 1-14 0v-2" /><line x1="12" y1="19" x2="12" y2="22" /></svg>
                                    </div>
                                ) : (
                                    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M12 2a3 3 0 0 0-3 3v7a3 3 0 0 0 6 0V5a3 3 0 0 0-3-3Z" /><path d="M19 10v2a7 7 0 0 1-14 0v-2" /><line x1="12" y1="19" x2="12" y2="22" /></svg>
                                )}
                            </button>

                            <button
                                className="btn btn-primary"
                                style={{
                                    position: 'absolute', right: 12, bottom: 12, borderRadius: 12,
                                    background: 'linear-gradient(135deg, var(--primary), var(--secondary))',
                                    padding: '10px 18px', fontWeight: 700, width: 50, height: 44,
                                    display: 'flex', alignItems: 'center', justifyContent: 'center'
                                }}
                                disabled={!input.trim() || analyzing}
                            >
                                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#fff" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><line x1="22" y1="2" x2="11" y2="13" /><polyline points="22 2 15 22 11 13 2 9 22 2" /></svg>
                            </button>
                        </div>
                    </form>
                </div>
            )}

            {analyzing && (
                <div className="card" style={{ padding: '80px 40px', textAlign: 'center', borderRadius: 24 }}>
                    <div className="ai-scanner" style={{ marginBottom: 40 }}>
                        <div style={{ position: 'relative', width: 120, height: 120, margin: '0 auto' }}>
                            <div style={{
                                position: 'absolute', inset: 0, border: '4px solid var(--primary-light)',
                                borderRadius: '50%', animation: 'ping 2s cubic-bezier(0, 0, 0.2, 1) infinite'
                            }} />
                            <div style={{
                                position: 'absolute', inset: 10, border: '4px solid var(--primary)',
                                borderRadius: '50%', animation: 'spin 3s linear infinite'
                            }} />
                            <div style={{
                                position: 'absolute', inset: 0, display: 'flex', alignItems: 'center',
                                justifyContent: 'center', fontSize: '2rem'
                            }}>🧠</div>
                        </div>
                    </div>
                    <h3 className="gradient-text" style={{ fontSize: '1.5rem', fontWeight: 700, marginBottom: 8 }}>Analyzing your symptoms...</h3>
                    <p style={{ color: 'var(--text-muted)' }}>Checking medical database and matching doctors</p>

                    <div style={{ maxWidth: 400, margin: '30px auto 0', background: '#f8fafc', padding: 20, borderRadius: 16, textAlign: 'left', fontStyle: 'italic' }}>
                        <p style={{ fontSize: '0.9rem', color: 'var(--text-muted)' }}>"{input}"</p>
                    </div>
                </div>
            )}

            {result && (
                <div className="fade-in">
                    <div className="card" style={{ padding: '30px 40px', borderRadius: 24, marginBottom: 24, borderLeft: '6px solid var(--primary)' }}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 20 }}>
                            <h3 style={{ fontSize: '1.3rem', fontWeight: 700 }}>AI Analysis Result</h3>
                            <button onClick={reset} style={{ color: 'var(--primary)', fontWeight: 700, fontSize: '0.85rem', background: 'var(--primary-xlight)', padding: '6px 14px', borderRadius: 8 }}>Start New Analysis</button>
                        </div>
                        <p style={{ fontSize: '1.05rem', lineHeight: 1.6, color: 'var(--text)', marginBottom: 20 }}>
                            {result.analysis.explanation}
                        </p>
                        <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap', marginBottom: 20 }}>
                            {result.analysis.identifiedSpecialties.map(s => (
                                <span key={s} style={{ background: 'var(--primary-light)', color: 'var(--primary-dark)', padding: '6px 14px', borderRadius: 20, fontSize: '0.85rem', fontWeight: 700 }}>
                                    #{s}
                                </span>
                            ))}
                        </div>
                        <div className="alert alert-info" style={{ marginTop: 10, background: '#f0f9ff', border: '1px solid #bae6fd', color: '#0369a1', fontSize: '0.8rem' }}>
                            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" style={{ flexShrink: 0 }}><circle cx="12" cy="12" r="10" /><line x1="12" y1="16" x2="12" y2="12" /><line x1="12" y1="8" x2="12.01" y2="8" /></svg>
                            {result.analysis.disclaimer}
                        </div>
                    </div>

                    <h3 style={{ fontSize: '1.2rem', fontWeight: 700, marginBottom: 20, paddingLeft: 10 }}>Recommended Doctors</h3>
                    {result.recommendations.length > 0 ? (
                        <div className="grid-3">
                            {result.recommendations.map(doc => (
                                <div key={doc._id} className="doctor-card" style={{ height: '100%', display: 'flex', flexDirection: 'column' }}>
                                    <div style={{ display: 'flex', gap: 14, marginBottom: 16 }}>
                                        <div style={{ width: 60, height: 60, borderRadius: 14, overflow: 'hidden', background: '#f1f5f9' }}>
                                            {doc.userId?.profileImage ? (
                                                <img src={`http://localhost:5000${doc.userId.profileImage}`} style={{ width: '100%', height: '100%', objectFit: 'cover' }} alt="" />
                                            ) : (
                                                <div style={{ width: '100%', height: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center', background: 'var(--primary-light)', color: 'var(--primary)', fontWeight: 800 }}>
                                                    {doc.userId?.name?.[0]}
                                                </div>
                                            )}
                                        </div>
                                        <div>
                                            <h3 style={{ margin: 0 }}>Dr. {doc.userId?.name}</h3>
                                            <p className="spec" style={{ margin: 0 }}>{doc.specialization}</p>
                                        </div>
                                    </div>
                                    <div style={{ marginBottom: 20, flex: 1 }}>
                                        <div className="stars" style={{ marginBottom: 4 }}>
                                            {'★'.repeat(Math.round(doc.rating || 5))}{'☆'.repeat(5 - Math.round(doc.rating || 5))}
                                            <span style={{ color: 'var(--text-dim)', fontSize: '0.75rem', marginLeft: 6 }}>({doc.totalReviews || 0} reviews)</span>
                                        </div>
                                        <p style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>{doc.experience} years experience · ${doc.ticketPrice}</p>
                                    </div>
                                    <button
                                        className="btn btn-primary"
                                        style={{ width: '100%', justifyContent: 'center' }}
                                        onClick={() => navigate(`/patient/book/${doc._id}`)}
                                    >
                                        Book Consultation
                                    </button>
                                </div>
                            ))}
                        </div>
                    ) : (
                        <div className="card" style={{ textAlign: 'center', padding: 40 }}>
                            <p style={{ color: 'var(--text-muted)' }}>No specific doctors found for these symptoms right now. Try searching all doctors.</p>
                            <button className="btn btn-outline" style={{ marginTop: 15 }} onClick={() => navigate('/patient/doctors')}>View All Doctors</button>
                        </div>
                    )}
                </div>
            )}

            <div ref={chatEndRef} />

            <style>{`
                @keyframes ping {
                    75%, 100% { transform: scale(1.5); opacity: 0; }
                }
                .fade-in { animation: fadeIn 0.8s ease-out; }
                @keyframes fadeIn {
                    from { opacity: 0; transform: translateY(20px); }
                    to { opacity: 1; transform: translateY(0); }
                }
                .pulse-mic {
                    animation: mic-pulse 1.5s infinite;
                }
                @keyframes mic-pulse {
                    0% { transform: scale(1); }
                    50% { transform: scale(1.15); }
                    100% { transform: scale(1); }
                }
            `}</style>
        </div>
    );
};

export default AIAssistant;
