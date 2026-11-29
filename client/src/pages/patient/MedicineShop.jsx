import { useState, useEffect } from 'react';
import API from '../../services/api';
import { toast } from 'react-hot-toast';
import { useSearchParams } from 'react-router-dom';

export default function MedicineShop() {
    const [medicines, setMedicines] = useState([]);
    const [pharmacies, setPharmacies] = useState([]);
    const [loading, setLoading] = useState(true);
    const [selectedPharmacy, setSelectedPharmacy] = useState('');
    const [selectedCategory, setSelectedCategory] = useState('');
    const [cart, setCart] = useState([]);
    const [showCart, setShowCart] = useState(false);
    const [checkingOut, setCheckingOut] = useState(false);
    const [shippingInfo, setShippingInfo] = useState({
        address: '',
        contact: ''
    });
    const [paymentMethod, setPaymentMethod] = useState('Cash on Delivery');
    const [prescriptionFile, setPrescriptionFile] = useState(null);
    const [searchParams] = useSearchParams();
    const prescriptionId = searchParams.get('prescriptionId');

    const categories = ['General', 'Pain Relief', 'Antibiotics', 'Respiratory', 'Heart', 'Vitamins'];

    useEffect(() => {
        fetchInitialData();
        const savedCart = localStorage.getItem('medibook_cart');
        if (savedCart) setCart(JSON.parse(savedCart));
    }, []);

    useEffect(() => {
        localStorage.setItem('medibook_cart', JSON.stringify(cart));
    }, [cart]);

    useEffect(() => {
        fetchMedicines();
    }, [selectedPharmacy, selectedCategory]);

    const fetchInitialData = async () => {
        try {
            const { data } = await API.get('/pharmacy/pharmacies');
            setPharmacies(data.pharmacies);

            if (prescriptionId) {
                const res = await API.get(`/prescriptions/${prescriptionId}`);
                const prescription = res.data.prescription;
                if (prescription && prescription.medicines) {
                    toast.success('Fulfilling your prescription...');
                    // Automatically add prescription medicines to cart if names match or just list them
                }
            }
        } catch (err) {
            toast.error('Failed to load initial data');
        }
    };

    const fetchMedicines = async () => {
        setLoading(true);
        try {
            let url = '/pharmacy/medicines?';
            if (selectedPharmacy) url += `pharmacyId=${selectedPharmacy}&`;
            if (selectedCategory) url += `category=${selectedCategory}`;
            const { data } = await API.get(url);
            setMedicines(data.medicines);
        } catch (err) {
            toast.error('Failed to load medicines');
        } finally {
            setLoading(false);
        }
    };

    const addToCart = (medicine) => {
        const existing = cart.find(item => item.medicineId === medicine._id);
        if (existing) {
            setCart(cart.map(item =>
                item.medicineId === medicine._id
                    ? { ...item, quantity: item.quantity + 1 }
                    : item
            ));
        } else {
            setCart([...cart, {
                medicineId: medicine._id,
                name: medicine.name,
                price: medicine.price,
                pharmacyId: medicine.pharmacyId._id,
                quantity: 1
            }]);
        }
        toast.success(`${medicine.name} added to cart`);
    };

    const removeFromCart = (id) => {
        setCart(cart.filter(item => item.medicineId !== id));
    };

    const totalAmount = cart.reduce((sum, item) => sum + (item.price * item.quantity), 0);

    const handleCheckout = async () => {
        if (!shippingInfo.address || !shippingInfo.contact) {
            return toast.error('Please provide shipping details');
        }
        if (cart.length === 0) return toast.error('Cart is empty');

        setCheckingOut(true);
        try {
            const formData = new FormData();
            formData.append('pharmacyId', cart[0].pharmacyId);
            formData.append('items', JSON.stringify(cart));
            formData.append('shippingAddress', shippingInfo.address);
            formData.append('contactNumber', shippingInfo.contact);
            if (prescriptionId) formData.append('prescriptionId', prescriptionId);
            if (prescriptionFile) formData.append('prescription', prescriptionFile);
            formData.append('paymentMethod', paymentMethod);

            await API.post('/pharmacy/orders', formData);

            toast.success('Order placed successfully!');
            setCart([]);
            setShowCart(false);
        } catch (err) {
            toast.error(err.response?.data?.message || 'Checkout failed');
        } finally {
            setCheckingOut(false);
        }
    };

    return (
        <div style={{ padding: '2rem', maxWidth: '1200px', margin: '0 auto' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2rem' }}>
                <div>
                    <h1 style={{ fontSize: '2.5rem', fontWeight: 800, color: '#1e293b', marginBottom: '0.5rem' }}>Medicine Shop</h1>
                    <p style={{ color: '#64748b' }}>Premium healthcare products delivered to your door.</p>
                </div>
                <button
                    onClick={() => setShowCart(true)}
                    style={{
                        padding: '0.75rem 1.5rem',
                        backgroundColor: '#10b981',
                        color: 'white',
                        border: 'none',
                        borderRadius: '12px',
                        fontWeight: 700,
                        cursor: 'pointer',
                        display: 'flex',
                        alignItems: 'center',
                        gap: '0.5rem',
                        boxShadow: '0 4px 12px rgba(16,185,129,0.2)'
                    }}
                >
                    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M6 2 3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4Z" /><path d="M3 6h18" /><path d="M16 10a4 4 0 0 1-8 0" /></svg>
                    Cart ({cart.length})
                </button>
            </div>

            {/* Filters */}
            <div style={{ display: 'flex', gap: '1rem', marginBottom: '2rem', flexWrap: 'wrap' }}>
                <select
                    value={selectedPharmacy}
                    onChange={(e) => setSelectedPharmacy(e.target.value)}
                    style={{ padding: '0.75rem', borderRadius: '10px', border: '1px solid #e2e8f0', minWidth: '200px' }}
                >
                    <option value="">All Pharmacies</option>
                    {pharmacies.map(p => <option key={p._id} value={p._id}>{p.name}</option>)}
                </select>

                <div style={{ display: 'flex', gap: '0.5rem' }}>
                    <button
                        onClick={() => setSelectedCategory('')}
                        style={{
                            padding: '0.5rem 1rem',
                            borderRadius: '20px',
                            border: '1px solid #e2e8f0',
                            backgroundColor: selectedCategory === '' ? '#1e293b' : 'white',
                            color: selectedCategory === '' ? 'white' : '#64748b',
                            cursor: 'pointer'
                        }}
                    >
                        All
                    </button>
                    {categories.map(cat => (
                        <button
                            key={cat}
                            onClick={() => setSelectedCategory(cat)}
                            style={{
                                padding: '0.5rem 1rem',
                                borderRadius: '20px',
                                border: '1px solid #e2e8f0',
                                backgroundColor: selectedCategory === cat ? '#1e293b' : 'white',
                                color: selectedCategory === cat ? 'white' : '#64748b',
                                cursor: 'pointer'
                            }}
                        >
                            {cat}
                        </button>
                    ))}
                </div>
            </div>

            {/* Medicine Grid */}
            {loading ? (
                <div style={{ textAlign: 'center', padding: '4rem' }}>Loading medicines...</div>
            ) : (
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))', gap: '1.5rem' }}>
                    {medicines.map(med => (
                        <div key={med._id} style={{
                            backgroundColor: 'white',
                            borderRadius: '20px',
                            padding: '1.5rem',
                            border: '1px solid #f1f5f9',
                            boxShadow: '0 4px 20px rgba(0,0,0,0.03)',
                            transition: 'transform 0.2s',
                        }}>
                            <div style={{
                                height: '160px',
                                backgroundColor: '#f8fafc',
                                borderRadius: '12px',
                                marginBottom: '1rem',
                                display: 'flex',
                                alignItems: 'center',
                                justifyContent: 'center',
                                color: '#94a3b8'
                            }}>
                                <svg width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"><path d="m10.5 20.5 10-10a4.95 4.95 0 1 0-7-7l-10 10a4.95 4.95 0 1 0 7 7Z" /><path d="m8.5 8.5 7 7" /></svg>
                            </div>
                            <h3 style={{ margin: '0 0 0.5rem 0', fontWeight: 700 }}>{med.name}</h3>
                            <p style={{ fontSize: '0.85rem', color: '#64748b', marginBottom: '1rem', height: '40px', overflow: 'hidden' }}>{med.description}</p>
                            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: 'auto' }}>
                                <span style={{ fontSize: '1.25rem', fontWeight: 800, color: '#10b981' }}>LKR {med.price}</span>
                                <button
                                    onClick={() => addToCart(med)}
                                    disabled={med.stock === 0}
                                    style={{
                                        padding: '0.5rem 1rem',
                                        backgroundColor: med.stock > 0 ? '#1e293b' : '#cbd5e1',
                                        color: 'white',
                                        border: 'none',
                                        borderRadius: '8px',
                                        cursor: 'pointer',
                                        fontWeight: 600
                                    }}
                                >
                                    {med.stock > 0 ? 'Add to Cart' : 'Out of Stock'}
                                </button>
                            </div>
                            <p style={{ fontSize: '0.7rem', color: '#94a3b8', marginTop: '0.75rem' }}>Sold by: {med.pharmacyId?.name}</p>
                        </div>
                    ))}
                </div>
            )}

            {/* Cart Modal */}
            {showCart && (
                <div style={{
                    position: 'fixed',
                    top: 0,
                    right: 0,
                    width: '400px',
                    height: '100vh',
                    backgroundColor: 'white',
                    boxShadow: '-10px 0 30px rgba(0,0,0,0.1)',
                    zIndex: 2000,
                    padding: '2rem',
                    display: 'flex',
                    flexDirection: 'column'
                }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2rem' }}>
                        <h2 style={{ margin: 0 }}>Your Cart</h2>
                        <button onClick={() => setShowCart(false)} style={{ background: 'none', border: 'none', fontSize: '1.5rem', cursor: 'pointer' }}>&times;</button>
                    </div>

                    <div style={{ flex: 1, overflowY: 'auto' }}>
                        {cart.length === 0 ? (
                            <p style={{ textAlign: 'center', color: '#64748b', marginTop: '2rem' }}>Your cart is empty</p>
                        ) : (
                            cart.map(item => (
                                <div key={item.medicineId} style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '1rem', padding: '1rem', backgroundColor: '#f8fafc', borderRadius: '12px' }}>
                                    <div>
                                        <h4 style={{ margin: 0 }}>{item.name}</h4>
                                        <p style={{ margin: '0.25rem 0', color: '#64748b', fontSize: '0.85rem' }}>LKR {item.price} x {item.quantity}</p>
                                    </div>
                                    <button onClick={() => removeFromCart(item.medicineId)} style={{ color: '#ef4444', background: 'none', border: 'none', cursor: 'pointer' }}>Remove</button>
                                </div>
                            ))
                        )}
                    </div>

                    {cart.length > 0 && (
                        <div style={{ borderTop: '1px solid #e2e8f0', paddingTop: '1.5rem' }}>
                            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '1rem' }}>
                                <span style={{ fontWeight: 600 }}>Total</span>
                                <span style={{ fontWeight: 800, fontSize: '1.25rem' }}>LKR {totalAmount.toFixed(2)}</span>
                            </div>

                            <div style={{ marginBottom: '1.5rem' }}>
                                <input
                                    type="text"
                                    placeholder="Shipping Address"
                                    value={shippingInfo.address}
                                    onChange={(e) => setShippingInfo({ ...shippingInfo, address: e.target.value })}
                                    style={{ width: '100%', padding: '0.75rem', borderRadius: '8px', border: '1px solid #e2e8f0', marginBottom: '0.5rem' }}
                                />
                                <input
                                    type="text"
                                    placeholder="Contact Number"
                                    value={shippingInfo.contact}
                                    onChange={(e) => setShippingInfo({ ...shippingInfo, contact: e.target.value })}
                                    style={{ width: '100%', padding: '0.75rem', borderRadius: '8px', border: '1px solid #e2e8f0', marginBottom: '0.5rem' }}
                                />
                                <select
                                    value={paymentMethod}
                                    onChange={(e) => setPaymentMethod(e.target.value)}
                                    style={{ width: '100%', padding: '0.75rem', borderRadius: '8px', border: '1px solid #e2e8f0' }}
                                >
                                    <option value="Cash on Delivery">Cash on Delivery</option>
                                    <option value="Cash">Cash (Pick up)</option>
                                    <option value="Online">Online Payment</option>
                                </select>
                            </div>

                            <div style={{ marginBottom: '1.5rem' }}>
                                <label style={{ display: 'block', fontSize: '0.8rem', fontWeight: 600, color: '#64748b', marginBottom: '0.5rem' }}>
                                    Upload Prescription (Optional)
                                </label>
                                <input
                                    type="file"
                                    onChange={(e) => setPrescriptionFile(e.target.files[0])}
                                    style={{ width: '100%', fontSize: '0.8rem' }}
                                    accept="image/*,.pdf"
                                />
                            </div>

                            <button
                                onClick={handleCheckout}
                                disabled={checkingOut}
                                style={{
                                    width: '100%',
                                    padding: '1rem',
                                    backgroundColor: '#1e293b',
                                    color: 'white',
                                    border: 'none',
                                    borderRadius: '12px',
                                    fontWeight: 700,
                                    cursor: 'pointer'
                                }}
                            >
                                {checkingOut ? 'Processing...' : 'Place Order'}
                            </button>
                        </div>
                    )}
                </div>
            )}
        </div>
    );
}
