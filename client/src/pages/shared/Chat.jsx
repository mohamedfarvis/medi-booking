import { useState, useEffect, useRef } from 'react';
import { useLocation } from 'react-router-dom';
import API from '../../services/api';
import { useAuth } from '../../context/AuthContext';
import toast from 'react-hot-toast';

const Chat = () => {
    const { user } = useAuth();
    const location = useLocation();
    const [conversations, setConversations] = useState([]);
    const [activeConv, setActiveConv] = useState(null);
    const [messages, setMessages] = useState([]);
    const [newMessage, setNewMessage] = useState('');
    const [loading, setLoading] = useState(true);
    const [sending, setSending] = useState(false);
    const messagesEndRef = useRef(null);

    // Initial load
    useEffect(() => {
        loadConversations();

        // Check if navigated from "Message Doctor" with a specific user
        const params = new URLSearchParams(location.search);
        const contactId = params.get('contact');
        if (contactId) {
            startNewConversation(contactId);
        }

        // Simple polling for new messages every 5 seconds
        const interval = setInterval(() => {
            if (activeConv) loadMessages(activeConv.otherUser._id);
            loadConversations();
        }, 5000);

        return () => clearInterval(interval);
    }, [activeConv]);

    useEffect(() => {
        scrollToBottom();
    }, [messages]);

    const scrollToBottom = () => {
        messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    };

    const loadConversations = async () => {
        try {
            const { data } = await API.get('/chat/conversations');
            setConversations(data.conversations);
        } catch (err) {
            console.error('Failed to load conversations');
        } finally {
            setLoading(false);
        }
    };

    const loadMessages = async (userId) => {
        try {
            const { data } = await API.get(`/chat/messages/${userId}`);
            setMessages(data.messages);
        } catch (err) {
            console.error('Failed to load messages');
        }
    };

    const startNewConversation = async (userId) => {
        try {
            // Find if exists in conv list
            const existing = conversations.find(c => c.otherUser._id === userId);
            if (existing) {
                setActiveConv(existing);
                loadMessages(userId);
            } else {
                // Fetch user info to show in header before first message
                const { data } = await API.get(`/users/${userId}`);
                setActiveConv({
                    otherUser: data.user,
                    lastMessage: '',
                    unread: 0
                });
                setMessages([]);
            }
        } catch (err) {
            toast.error('User not found');
        }
    };

    const selectConversation = (conv) => {
        setActiveConv(conv);
        loadMessages(conv.otherUser._id);
    };

    const handleSend = async (e) => {
        e.preventDefault();
        if (!newMessage.trim() || !activeConv) return;

        setSending(true);
        try {
            const { data } = await API.post('/chat/send', {
                receiverId: activeConv.otherUser._id,
                message: newMessage
            });
            setMessages([...messages, data.message]);
            setNewMessage('');
            loadConversations();
        } catch (err) {
            toast.error('Failed to send message');
        } finally {
            setSending(false);
        }
    };

    if (loading) return <div style={{ display: 'flex', justifyContent: 'center', padding: 100 }}><span className="spinner" /></div>;

    return (
        <div style={{ display: 'flex', height: 'calc(100vh - 120px)', background: '#fff', borderRadius: 16, border: '1px solid var(--border)', overflow: 'hidden' }}>
            {/* Sidebar */}
            <div style={{ width: 320, borderRight: '1px solid var(--border)', display: 'flex', flexDirection: 'column' }}>
                <div style={{ padding: 20, borderBottom: '1px solid var(--border)' }}>
                    <h2 style={{ fontSize: '1.2rem', fontWeight: 700 }}>Messages</h2>
                </div>
                <div style={{ flex: 1, overflowY: 'auto' }}>
                    {conversations.length === 0 ? (
                        <div style={{ padding: 30, textAlign: 'center', color: 'var(--text-dim)', fontSize: '0.9rem' }}>
                            No conversations yet
                        </div>
                    ) : conversations.map(conv => (
                        <div
                            key={conv.otherUser._id}
                            onClick={() => selectConversation(conv)}
                            style={{
                                padding: '16px 20px', cursor: 'pointer', transition: 'var(--transition)',
                                background: activeConv?.otherUser?._id === conv.otherUser._id ? 'var(--primary-xlight)' : 'transparent',
                                borderLeft: activeConv?.otherUser?._id === conv.otherUser._id ? '4px solid var(--primary)' : '4px solid transparent',
                                borderBottom: '1px solid var(--border-light)'
                            }}
                        >
                            <div style={{ display: 'flex', gap: 12, alignItems: 'center' }}>
                                <div style={{ width: 44, height: 44, borderRadius: '50%', background: 'var(--primary-light)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 700, color: 'var(--primary)', flexShrink: 0 }}>
                                    {conv.otherUser.name.charAt(0)}
                                </div>
                                <div style={{ flex: 1, overflow: 'hidden' }}>
                                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 4 }}>
                                        <span style={{ fontWeight: 700, fontSize: '0.94rem' }}>{conv.otherUser.name}</span>
                                        <span style={{ fontSize: '0.7rem', color: 'var(--text-dim)' }}>
                                            {new Date(conv.lastTime).toLocaleDateString([], { hour: '2-digit', minute: '2-digit' })}
                                        </span>
                                    </div>
                                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                                        <p style={{ fontSize: '0.84rem', color: 'var(--text-muted)', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                                            {conv.lastMessage}
                                        </p>
                                        {conv.unread > 0 && (
                                            <span style={{ background: 'var(--primary)', color: '#fff', fontSize: '0.7rem', padding: '2px 6px', borderRadius: 10, fontWeight: 700 }}>
                                                {conv.unread}
                                            </span>
                                        )}
                                    </div>
                                </div>
                            </div>
                        </div>
                    ))}
                </div>
            </div>

            {/* Chat Area */}
            <div style={{ flex: 1, display: 'flex', flexDirection: 'column', background: '#f8fafc' }}>
                {activeConv ? (
                    <>
                        <div style={{ padding: '16px 24px', background: '#fff', borderBottom: '1px solid var(--border)', display: 'flex', alignItems: 'center', gap: 12 }}>
                            <div style={{ width: 40, height: 40, borderRadius: '50%', background: 'var(--primary-light)', color: 'var(--primary)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 700 }}>
                                {activeConv.otherUser.name.charAt(0)}
                            </div>
                            <div>
                                <h3 style={{ fontSize: '1rem', fontWeight: 700 }}>{activeConv.otherUser.name}</h3>
                                <p style={{ fontSize: '0.75rem', color: 'var(--primary)', fontWeight: 600, textTransform: 'capitalize' }}>{activeConv.otherUser.role}</p>
                            </div>
                        </div>

                        <div style={{ flex: 1, padding: 24, overflowY: 'auto', display: 'flex', flexDirection: 'column', gap: 16 }}>
                            {messages.map((msg, i) => {
                                const isMe = msg.sender === user._id;
                                return (
                                    <div key={msg._id} style={{ display: 'flex', justifyContent: isMe ? 'flex-end' : 'flex-start' }}>
                                        <div style={{
                                            maxWidth: '70%', padding: '12px 16px', borderRadius: 16,
                                            background: isMe ? 'var(--primary)' : '#fff',
                                            color: isMe ? '#fff' : 'var(--text)',
                                            boxShadow: '0 2px 8px rgba(0,0,0,0.04)',
                                            borderTopRightRadius: isMe ? 4 : 16,
                                            borderTopLeftRadius: isMe ? 16 : 4,
                                        }}>
                                            <p style={{ fontSize: '0.94rem', lineHeight: 1.5 }}>{msg.message}</p>
                                            <div style={{ display: 'flex', justifyContent: 'flex-end', marginTop: 4, alignItems: 'center', gap: 4 }}>
                                                <span style={{ fontSize: '0.65rem', opacity: 0.7 }}>
                                                    {new Date(msg.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                                                </span>
                                                {isMe && (
                                                    <span style={{ fontSize: '0.7rem' }}>
                                                        {msg.status === 'read' ? '✓✓' : '✓'}
                                                    </span>
                                                )}
                                            </div>
                                        </div>
                                    </div>
                                );
                            })}
                            <div ref={messagesEndRef} />
                        </div>

                        <form onSubmit={handleSend} style={{ padding: 20, background: '#fff', borderTop: '1px solid var(--border)', display: 'flex', gap: 12 }}>
                            <input
                                className="form-control"
                                placeholder="Type a message..."
                                value={newMessage}
                                onChange={e => setNewMessage(e.target.value)}
                                style={{ borderRadius: 24, padding: '12px 20px' }}
                            />
                            <button className="btn btn-primary" type="submit" disabled={sending || !newMessage.trim()} style={{ borderRadius: '50%', width: 48, height: 48, padding: 0, justifyContent: 'center' }}>
                                <svg width="20" height="20" fill="none" stroke="currentColor" viewBox="0 0 24 24" style={{ transform: 'rotate(45deg)', marginLeft: -4 }}>
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M12 19l9 2-9-18-9 18 9-2zm0 0v-8" />
                                </svg>
                            </button>
                        </form>
                    </>
                ) : (
                    <div className="empty-state">
                        <div style={{ color: 'var(--text-dim)', marginBottom: 20 }}>
                            <svg width="60" height="60" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"><path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z" /></svg>
                        </div>
                        <p>Select a conversation to start chatting</p>
                    </div>
                )}
            </div>
        </div>
    );
};

export default Chat;
