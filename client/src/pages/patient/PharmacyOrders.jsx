import { useState, useEffect } from 'react';
import API from '../../services/api';
import { toast } from 'react-hot-toast';

export default function PharmacyOrders() {
    const [orders, setOrders] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        fetchOrders();
    }, []);

    const fetchOrders = async () => {
        try {
            const { data } = await API.get('/pharmacy/my-orders');
            setOrders(data.orders);
        } catch (err) {
            toast.error('Failed to load orders');
        } finally {
            setLoading(false);
        }
    };

    const getStatusStyle = (status) => {
        const styles = {
            Pending: { bg: '#fff7ed', color: '#ea580c' },
            Processing: { bg: '#eff6ff', color: '#2563eb' },
            Shipped: { bg: '#fdf4ff', color: '#a21caf' },
            Delivered: { bg: '#f0fdf4', color: '#16a34a' },
            Cancelled: { bg: '#fef2f2', color: '#dc2626' }
        };
        return styles[status] || styles.Pending;
    };

    return (
        <div style={{ padding: '2rem', maxWidth: '1000px', margin: '0 auto' }}>
            <h1 style={{ fontWeight: 800, fontSize: '2.5rem', marginBottom: '2rem' }}>My Pharmacy Orders</h1>

            {loading ? (
                <div>Loading orders...</div>
            ) : orders.length === 0 ? (
                <div style={{ textAlign: 'center', padding: '4rem', backgroundColor: 'white', borderRadius: '20px' }}>
                    <p style={{ color: '#64748b', fontSize: '1.1rem' }}>You haven't placed any pharmacy orders yet.</p>
                </div>
            ) : (
                <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
                    {orders.map(order => (
                        <div key={order._id} style={{ backgroundColor: 'white', borderRadius: '20px', padding: '1.5rem', border: '1px solid #f1f5f9', boxShadow: '0 4px 20px rgba(0,0,0,0.02)' }}>
                            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '1.5rem' }}>
                                <div>
                                    <h3 style={{ margin: 0 }}>Order #{order._id.slice(-8).toUpperCase()}</h3>
                                    <p style={{ margin: '0.25rem 0', color: '#64748b', fontSize: '0.85rem' }}>Placed on {new Date(order.createdAt).toLocaleDateString()}</p>
                                </div>
                                <span style={{
                                    padding: '0.4rem 1rem',
                                    borderRadius: '20px',
                                    fontSize: '0.75rem',
                                    fontWeight: 700,
                                    backgroundColor: getStatusStyle(order.status).bg,
                                    color: getStatusStyle(order.status).color
                                }}>
                                    {order.status}
                                </span>
                            </div>

                            <div style={{ marginBottom: '1.5rem' }}>
                                {order.items.map((item, idx) => (
                                    <div key={idx} style={{ display: 'flex', justifyContent: 'space-between', padding: '0.5rem 0', borderBottom: idx === order.items.length - 1 ? 'none' : '1px solid #f1f5f9' }}>
                                        <span>{item.name} x {item.quantity}</span>
                                        <span style={{ fontWeight: 600 }}>LKR {(item.price * item.quantity).toFixed(2)}</span>
                                    </div>
                                ))}
                            </div>

                            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', paddingTop: '1rem', borderTop: '1px solid #f1f5f9' }}>
                                <div>
                                    <p style={{ margin: 0, fontSize: '0.75rem', color: '#94a3b8' }}>Pharmacy</p>
                                    <p style={{ margin: 0, fontWeight: 600 }}>{order.pharmacyId?.name}</p>
                                </div>
                                <div style={{ textAlign: 'right' }}>
                                    <p style={{ margin: 0, fontSize: '0.75rem', color: '#94a3b8' }}>Total Amount</p>
                                    <p style={{ margin: 0, fontWeight: 800, fontSize: '1.25rem', color: '#10b981' }}>LKR {order.totalAmount.toFixed(2)}</p>
                                </div>
                            </div>
                        </div>
                    ))}
                </div>
            )}
        </div>
    );
}
