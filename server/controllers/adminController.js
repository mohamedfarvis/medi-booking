const User = require('../models/User');
const Doctor = require('../models/Doctor');
const Appointment = require('../models/Appointment');
const Payment = require('../models/Payment');

// @GET /api/admin/stats
exports.getStats = async (req, res) => {
    const totalPatients = await User.countDocuments({ role: 'patient' });
    const totalDoctors = await Doctor.countDocuments({ isApproved: true });
    const totalAppointments = await Appointment.countDocuments();
    const totalRevenue = await Payment.aggregate([{ $match: { status: 'success' } }, { $group: { _id: null, total: { $sum: '$amount' } } }]);
    const monthlyRevenue = await Payment.aggregate([
        { $match: { status: 'success' } },
        { $group: { _id: { $dateToString: { format: '%Y-%m', date: '$createdAt' } }, total: { $sum: '$amount' }, count: { $sum: 1 } } },
        { $sort: { _id: 1 } }, { $limit: 12 },
    ]);
    const appointmentStats = await Appointment.aggregate([
        { $group: { _id: '$status', count: { $sum: 1 } } },
    ]);
    res.json({ success: true, totalPatients, totalDoctors, totalAppointments, totalRevenue: totalRevenue[0]?.total || 0, monthlyRevenue, appointmentStats });
};

// @GET /api/admin/doctors
exports.getDoctors = async (req, res) => {
    const doctors = await Doctor.find().populate('userId', 'name email phone profileImage');
    res.json({ success: true, doctors });
};

// @PUT /api/admin/doctors/:id/approve
exports.approveDoctor = async (req, res) => {
    const doctor = await Doctor.findByIdAndUpdate(req.params.id, { isApproved: true }, { new: true });
    res.json({ success: true, doctor });
};

// @DELETE /api/admin/doctors/:id
exports.deleteDoctor = async (req, res) => {
    await Doctor.findByIdAndDelete(req.params.id);
    res.json({ success: true, message: 'Doctor removed' });
};

// @GET /api/admin/patients
exports.getPatients = async (req, res) => {
    const patients = await User.find({ role: 'patient' }).select('-password');
    res.json({ success: true, patients });
};

// @PUT /api/admin/users/:id/block
exports.toggleBlock = async (req, res) => {
    const user = await User.findById(req.params.id);
    if (!user) return res.status(404).json({ success: false, message: 'User not found' });
    user.isBlocked = !user.isBlocked;
    await user.save();
    res.json({ success: true, isBlocked: user.isBlocked });
};

// @GET /api/admin/appointments
exports.getAllAppointments = async (req, res) => {
    const appointments = await Appointment.find()
        .populate('patientId', 'name email')
        .populate({ path: 'doctorId', populate: { path: 'userId', select: 'name' } })
        .sort({ createdAt: -1 });
    res.json({ success: true, appointments });
};

// @GET /api/admin/revenue
exports.getRevenue = async (req, res) => {
    const payments = await Payment.find({ status: 'success' })
        .populate('patientId', 'name')
        .populate({ path: 'doctorId', populate: { path: 'userId', select: 'name' } })
        .sort({ createdAt: -1 });
    res.json({ success: true, payments });
};
