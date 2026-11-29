import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import { AuthProvider, useAuth } from './context/AuthContext';
import ProtectedRoute from './components/ProtectedRoute';
import Sidebar from './components/Sidebar';
import VideoCall from './components/VideoCall';
import './index.css';

// Auth Pages
import Login from './pages/auth/Login';
import Register from './pages/auth/Register';
import ForgotPassword from './pages/auth/ForgotPassword';

// Patient Pages
import PatientDashboard from './pages/patient/Dashboard';
import FindDoctors from './pages/patient/FindDoctors';
import DoctorDetail from './pages/patient/DoctorDetail';
import PatientAppointments from './pages/patient/Appointments';
import PatientPrescriptions from './pages/patient/Prescriptions';
import PatientVitals from './pages/patient/Vitals';
import AIAssistant from './pages/patient/AIAssistant';
import MedicalRecords from './pages/patient/MedicalRecords';
import MedicineShop from './pages/patient/MedicineShop';
import PharmacyOrders from './pages/patient/PharmacyOrders';
import PharmacistOrders from './pages/pharmacist/PharmacistOrders';
import ManageInventory from './pages/pharmacist/ManageInventory';
import PatientProfile from './pages/patient/Profile';
import BookAppointment from './pages/patient/BookAppointment';
import PaymentPage from './pages/patient/Payment';
import Chat from './pages/shared/Chat';

// Doctor Pages
import DoctorDashboard from './pages/doctor/Dashboard';
import DoctorAppointments from './pages/doctor/Appointments';
import ManageSlots from './pages/doctor/ManageSlots';
import DoctorEarnings from './pages/doctor/Earnings';
import DoctorProfile from './pages/doctor/Profile';

// Admin Pages
import AdminPharmacies from './pages/admin/Pharmacies';
import AdminDashboard from './pages/admin/Dashboard';
import AdminDoctors from './pages/admin/Doctors';
import AdminPatients from './pages/admin/Patients';
import AdminAppointments from './pages/admin/Appointments';
import AdminRevenue from './pages/admin/Revenue';
import AdminDepartments from './pages/admin/Departments';

const Layout = ({ children }) => {
    const { user } = useAuth();
    if (!user) return children;
    return (
        <div className="app-layout">
            <Sidebar />
            <div className="main-content">{children}</div>
        </div>
    );
};

const RoleRedirect = () => {
    const { user } = useAuth();
    if (!user) return <Navigate to="/login" replace />;
    if (user.role === 'admin') return <Navigate to="/admin" replace />;
    if (user.role === 'doctor') return <Navigate to="/doctor" replace />;
    return <Navigate to="/patient" replace />;
};

const App = () => (
    <AuthProvider>
        <BrowserRouter>
            <Toaster position="top-right" toastOptions={{ style: { background: '#1e293b', color: '#f1f5f9', border: '1px solid #334155' } }} />
            <Routes>
                {/* Public */}
                <Route path="/" element={<RoleRedirect />} />
                <Route path="/login" element={<Login />} />
                <Route path="/register" element={<Register />} />
                <Route path="/forgot-password" element={<ForgotPassword />} />

                {/* Pharmacist Routes */}
                <Route path="/pharmacist/orders" element={<ProtectedRoute roles={['pharmacist']}><Layout><PharmacistOrders /></Layout></ProtectedRoute>} />
                <Route path="/pharmacist/inventory" element={<ProtectedRoute roles={['pharmacist']}><Layout><ManageInventory /></Layout></ProtectedRoute>} />
                <Route path="/pharmacist/profile" element={<ProtectedRoute roles={['pharmacist']}><Layout><PatientProfile /></Layout></ProtectedRoute>} />

                {/* Patient Routes */}
                <Route path="/patient/doctors" element={<ProtectedRoute roles={['patient']}><Layout><FindDoctors /></Layout></ProtectedRoute>} />
                <Route path="/patient/doctors/:id" element={<ProtectedRoute roles={['patient']}><Layout><DoctorDetail /></Layout></ProtectedRoute>} />
                <Route path="/patient/book/:id" element={<ProtectedRoute roles={['patient']}><Layout><BookAppointment /></Layout></ProtectedRoute>} />
                <Route path="/patient/appointments" element={<ProtectedRoute roles={['patient']}><Layout><PatientAppointments /></Layout></ProtectedRoute>} />
                <Route path="/patient/pay/:id" element={<ProtectedRoute roles={['patient']}><Layout><PaymentPage /></Layout></ProtectedRoute>} />
                <Route path="/patient/prescriptions" element={<ProtectedRoute roles={['patient']}><Layout><PatientPrescriptions /></Layout></ProtectedRoute>} />
                <Route path="/patient/vitals" element={<ProtectedRoute roles={['patient']}><Layout><PatientVitals /></Layout></ProtectedRoute>} />
                <Route path="/patient/ai-assistant" element={<ProtectedRoute roles={['patient']}><Layout><AIAssistant /></Layout></ProtectedRoute>} />
                <Route path="/patient/medical-reports" element={<ProtectedRoute roles={['patient']}><Layout><MedicalRecords /></Layout></ProtectedRoute>} />
                <Route path="/patient/medicine-shop" element={<ProtectedRoute roles={['patient']}><Layout><MedicineShop /></Layout></ProtectedRoute>} />
                <Route path="/patient/pharmacy-orders" element={<ProtectedRoute roles={['patient']}><Layout><PharmacyOrders /></Layout></ProtectedRoute>} />
                <Route path="/patient/messages" element={<ProtectedRoute roles={['patient']}><Layout><Chat /></Layout></ProtectedRoute>} />
                <Route path="/patient/profile" element={<ProtectedRoute roles={['patient']}><Layout><PatientProfile /></Layout></ProtectedRoute>} />
                <Route path="/patient" element={<ProtectedRoute roles={['patient']}><Layout><PatientDashboard /></Layout></ProtectedRoute>} />

                {/* Doctor Routes */}
                <Route path="/doctor" element={<ProtectedRoute roles={['doctor']}><Layout><DoctorDashboard /></Layout></ProtectedRoute>} />
                <Route path="/doctor/appointments" element={<ProtectedRoute roles={['doctor']}><Layout><DoctorAppointments /></Layout></ProtectedRoute>} />
                <Route path="/doctor/slots" element={<ProtectedRoute roles={['doctor']}><Layout><ManageSlots /></Layout></ProtectedRoute>} />
                <Route path="/doctor/messages" element={<ProtectedRoute roles={['doctor']}><Layout><Chat /></Layout></ProtectedRoute>} />
                <Route path="/doctor/earnings" element={<ProtectedRoute roles={['doctor']}><Layout><DoctorEarnings /></Layout></ProtectedRoute>} />
                <Route path="/doctor/profile" element={<ProtectedRoute roles={['doctor']}><Layout><DoctorProfile /></Layout></ProtectedRoute>} />

                {/* Admin Routes */}
                <Route path="/admin" element={<ProtectedRoute roles={['admin']}><Layout><AdminDashboard /></Layout></ProtectedRoute>} />
                <Route path="/admin/pharmacies" element={<ProtectedRoute roles={['admin']}><Layout><AdminPharmacies /></Layout></ProtectedRoute>} />
                <Route path="/admin/doctors" element={<ProtectedRoute roles={['admin']}><Layout><AdminDoctors /></Layout></ProtectedRoute>} />
                <Route path="/admin/patients" element={<ProtectedRoute roles={['admin']}><Layout><AdminPatients /></Layout></ProtectedRoute>} />
                <Route path="/admin/appointments" element={<ProtectedRoute roles={['admin']}><Layout><AdminAppointments /></Layout></ProtectedRoute>} />
                <Route path="/admin/revenue" element={<ProtectedRoute roles={['admin']}><Layout><AdminRevenue /></Layout></ProtectedRoute>} />
                <Route path="/admin/departments" element={<ProtectedRoute roles={['admin']}><Layout><AdminDepartments /></Layout></ProtectedRoute>} />

                {/* Video Call */}
                <Route path="/video-call/:appointmentId" element={<ProtectedRoute roles={['patient', 'doctor']}><VideoCall /></ProtectedRoute>} />

                <Route path="*" element={<Navigate to="/" replace />} />
            </Routes>
        </BrowserRouter>
    </AuthProvider>
);

export default App;
