import { useState, useEffect } from 'react';
import API from '../../services/api';
import { toast } from 'react-hot-toast';

export default function PharmacistOrders() {
    const [orders, setOrders] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        fetchOrders();
    }, []);

    const fetchOrders = async () => {
        try {
            const { data } = await API.get('/pharmacy/pharmacy-orders');
            setOrders(data.orders);
        } catch (err) {
            toast.error('Failed to load pharmacy orders');
        } finally {
            setLoading(false);
        }
    };

    const updateStatus = async (orderId, status) => {
        try {
            await API.patch(`/pharmacy/orders/${orderId}/status`, { status });
            toast.success(`Order marked as ${status}`);
            fetchOrders();
        } catch (err) {
            toast.error('Failed to update status');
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
        <div style={{ padding: '2rem', maxWidth: '1200px', margin: '0 auto' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2rem' }}>
                <h1 style={{ fontWeight: 800, fontSize: '2.5rem' }}>Pharmacist Orders</h1>
                <button
                    onClick={fetchOrders}
                    style={{ padding: '0.6rem 1.2rem', backgroundColor: 'var(--bg)', border: '1px solid var(--border)', borderRadius: '10px', fontWeight: 600, cursor: 'pointer' }}
                >
                    Refresh
                </button>
            </div>

            {loading ? (
                <div style={{ textAlign: 'center', padding: '4rem' }}><span className="spinner" /></div>
            ) : orders.length === 0 ? (
                <div style={{ textAlign: 'center', padding: '4rem', backgroundColor: 'white', borderRadius: '20px', border: '1px solid var(--border)' }}>
                    <p style={{ color: 'var(--text-muted)', fontSize: '1.1rem' }}>No orders found for your pharmacy yet.</p>
                </div>
            ) : (
                <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
                    {orders.map(order => (
                        <div key={order._id} style={{ backgroundColor: 'white', borderRadius: '20px', padding: '1.5rem', border: '1px solid var(--border)', boxShadow: '0 4px 20px rgba(0,0,0,0.02)' }}>
                            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '1.5rem' }}>
                                <div>
                                    <h3 style={{ margin: 0 }}>Order #{order._id.slice(-8).toUpperCase()}</h3>
                                    <p style={{ margin: '0.25rem 0', color: 'var(--text-muted)', fontSize: '0.85rem' }}>Placed by {order.patientId?.name} ({order.patientId?.phone})</p>
                                    <p style={{ margin: '0.25rem 0', fontSize: '0.85rem' }}><strong>Ship to:</strong> {order.shippingAddress}</p>
                                    <p style={{ margin: '0.25rem 0', fontSize: '0.85rem' }}><strong>Payment:</strong> {order.paymentMethod}</p>
                                </div>
                                <div style={{ textAlign: 'right' }}>
                                    <span style={{
                                        padding: '0.4rem 1rem',
                                        borderRadius: '20px',
                                        fontSize: '0.75rem',
                                        fontWeight: 700,
                                        backgroundColor: getStatusStyle(order.status).bg,
                                        color: getStatusStyle(order.status).color,
                                        display: 'inline-block',
                                        marginBottom: '10px'
                                    }}>
                                        {order.status}
                                    </span>
                                    {order.prescriptionId && (
                                        <div style={{ color: 'var(--primary)', fontSize: '0.8rem', fontWeight: 600 }}>
                                            Linked to Prescription: {order.prescriptionId.diagnosis}
                                        </div>
                                    )}
                                    {order.customPrescription && (
                                        <div style={{ marginTop: '5px' }}>
                                            <a
                                                href={`http://localhost:5000/${order.customPrescription}`}
                                                target="_blank"
                                                rel="noreferrer"
                                                style={{ fontSize: '0.75rem', color: '#10b981', fontWeight: 600, textDecoration: 'none', border: '1px solid #10b981', padding: '2px 8px', borderRadius: '4px' }}
                                            >
                                                📄 View Uploaded Prescription
                                            </a>
                                        </div>
                                    )}
                                </div>
                            </div>

                            <div style={{ marginBottom: '1.5rem', backgroundColor: 'var(--bg)', padding: '1rem', borderRadius: '12px' }}>
                                {order.items.map((item, idx) => (
                                    <div key={idx} style={{ display: 'flex', justifyContent: 'space-between', padding: '0.5rem 0', borderBottom: idx === order.items.length - 1 ? 'none' : '1px solid var(--border)' }}>
                                        <span>{item.name} x {item.quantity}</span>
                                        <span style={{ fontWeight: 600 }}>LKR {(item.price * item.quantity).toFixed(2)}</span>
                                    </div>
                                ))}
                                <div style={{ display: 'flex', justifyContent: 'space-between', paddingTop: '0.75rem', marginTop: '0.5rem', borderTop: '2px solid var(--border)', fontWeight: 800, fontSize: '1.1rem' }}>
                                    <span>Total Amount</span>
                                    <span style={{ color: 'var(--success)' }}>LKR {order.totalAmount.toFixed(2)}</span>
                                </div>
                            </div>

                            <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap' }}>
                                {order.status === 'Pending' && <button onClick={() => updateStatus(order._id, 'Processing')} className="btn btn-primary btn-sm">Start Processing</button>}
                                {order.status === 'Processing' && <button onClick={() => updateStatus(order._id, 'Shipped')} className="btn btn-info btn-sm" style={{ color: 'white' }}>Ship Order</button>}
                                {order.status === 'Shipped' && <button onClick={() => updateStatus(order._id, 'Delivered')} className="btn btn-success btn-sm">Mark Delivered</button>}
                                {order.status !== 'Delivered' && order.status !== 'Cancelled' && (
                                    <button onClick={() => updateStatus(order._id, 'Cancelled')} className="btn btn-outline btn-sm" style={{ color: '#ef4444', borderColor: '#ef4444' }}>Cancel</button>
                                )}
                            </div>
                        </div>
                    ))}
                </div>
            )}
        </div>
    );
}
