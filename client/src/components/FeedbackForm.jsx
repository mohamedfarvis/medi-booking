import { useState } from 'react';
import API from '../services/api';
import toast from 'react-hot-toast';

const FeedbackForm = ({ appointmentId, doctorName, onClose, onSuccess }) => {
    const [rating, setRating] = useState(5);
    const [comment, setComment] = useState('');
    const [loading, setLoading] = useState(false);

    const handleSubmit = async (e) => {
        e.preventDefault();
        setLoading(true);
        try {
            await API.post('/feedback', { appointmentId, rating, comment });
            toast.success('Feedback submitted successfully');
            if (onSuccess) onSuccess();
            onClose();
        } catch (error) {
            toast.error(error.response?.data?.message || 'Failed to submit feedback');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="modal-overlay" onClick={onClose}>
            <div className="modal" onClick={e => e.stopPropagation()}>
                <div className="modal-header">
                    <h2>Rate & Review: {doctorName}</h2>
                    <button onClick={onClose} style={{ background: 'none', fontSize: '1.5rem', color: 'var(--text-dim)' }}>&times;</button>
                </div>
                <form onSubmit={handleSubmit}>
                    <div className="form-group" style={{ marginBottom: 20 }}>
                        <label>Rating</label>
                        <div className="star-rating" style={{ display: 'flex', gap: 10, fontSize: '1.5rem', cursor: 'pointer', margin: '10px 0' }}>
                            {[1, 2, 3, 4, 5].map((star) => (
                                <span
                                    key={star}
                                    onClick={() => setRating(star)}
                                    style={{ color: star <= rating ? '#fbbf24' : '#d1d5db' }}
                                >
                                    ★
                                </span>
                            ))}
                        </div>
                    </div>
                    <div className="form-group">
                        <label>Your Feedback</label>
                        <textarea
                            className="form-control"
                            value={comment}
                            onChange={(e) => setComment(e.target.value)}
                            placeholder="Write your experience..."
                            required
                            rows="4"
                        ></textarea>
                    </div>
                    <div style={{ display: 'flex', gap: 12, marginTop: 20 }}>
                        <button type="button" className="btn btn-outline" onClick={onClose} style={{ flex: 1 }}>Cancel</button>
                        <button type="submit" className="btn btn-primary" disabled={loading} style={{ flex: 1 }}>
                            {loading ? <span className="spinner-sm" /> : 'Submit Feedback'}
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
};

export default FeedbackForm;
