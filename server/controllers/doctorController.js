const Doctor = require('../models/Doctor');
const User = require('../models/User');

// @GET /api/doctors – All approved doctors (public)
exports.getAllDoctors = async (req, res) => {
    try {
        const { specialization, name } = req.query;
        let query = { isApproved: true };
        if (specialization) query.specialization = { $regex: specialization, $options: 'i' };
        const doctors = await Doctor.find(query).populate('userId', 'name email profileImage phone');
        let result = doctors;
        if (name) result = doctors.filter(d => d.userId?.name?.toLowerCase().includes(name.toLowerCase()));
        res.json({ success: true, count: result.length, doctors: result });
    } catch (err) {
        res.status(500).json({ success: false, message: err.message });
    }
};

// @GET /api/doctors/:id — supports both Doctor._id AND User._id
exports.getDoctorById = async (req, res) => {
    try {
        // Try as Doctor._id first
        let doctor = await Doctor.findById(req.params.id).populate('userId', 'name email profileImage phone');
        // If not found by Doctor._id, try by userId (for when frontend passes User._id)
        if (!doctor) {
            doctor = await Doctor.findOne({ userId: req.params.id }).populate('userId', 'name email profileImage phone');
        }
        if (!doctor) return res.status(404).json({ success: false, message: 'Doctor not found' });
        res.json({ success: true, doctor });
    } catch (err) {
        res.status(500).json({ success: false, message: err.message });
    }
};

// @GET /api/doctors/me — Doctor's own profile
exports.getMyProfile = async (req, res) => {
    try {
        const doctor = await Doctor.findOne({ userId: req.user._id }).populate('userId', 'name email profileImage phone');
        if (!doctor) return res.status(404).json({ success: false, message: 'Doctor profile not found' });
        res.json({ success: true, doctor });
    } catch (err) {
        res.status(500).json({ success: false, message: err.message });
    }
};

// @PUT /api/doctors/me — Update doctor profile
exports.updateProfile = async (req, res) => {
    try {
        const { specialization, experience, fees, hospitalName, department, bio, qualifications } = req.body;
        const doctor = await Doctor.findOneAndUpdate(
            { userId: req.user._id },
            { specialization, experience, fees, hospitalName, department, bio, qualifications },
            { new: true, runValidators: false }
        ).populate('userId', 'name email');
        if (!doctor) return res.status(404).json({ success: false, message: 'Doctor not found' });
        res.json({ success: true, doctor });
    } catch (err) {
        res.status(500).json({ success: false, message: err.message });
    }
};

// @PUT /api/doctors/slots — Set available slots
exports.setSlots = async (req, res) => {
    try {
        const doctor = await Doctor.findOneAndUpdate(
            { userId: req.user._id },
            { availableSlots: req.body.slots },
            { new: true }
        );
        if (!doctor) return res.status(404).json({ success: false, message: 'Doctor not found' });
        res.json({ success: true, doctor });
    } catch (err) {
        res.status(500).json({ success: false, message: err.message });
    }
};

// @GET /api/doctors/:id/slots — supports both Doctor._id and User._id
exports.getSlots = async (req, res) => {
    try {
        let doctor = await Doctor.findById(req.params.id).select('availableSlots');
        if (!doctor) {
            doctor = await Doctor.findOne({ userId: req.params.id }).select('availableSlots');
        }
        if (!doctor) return res.status(404).json({ success: false, message: 'Doctor not found' });
        res.json({ success: true, slots: doctor.availableSlots });
    } catch (err) {
        res.status(500).json({ success: false, message: err.message });
    }
};

// @GET /api/doctors/specializations
exports.getSpecializations = async (req, res) => {
    try {
        const specs = await Doctor.distinct('specialization');
        res.json({ success: true, specializations: specs });
    } catch (err) {
        res.status(500).json({ success: false, message: err.message });
    }
};

// @GET /api/doctors/earnings
exports.getEarnings = async (req, res) => {
    try {
        const Payment = require('../models/Payment');
        const doctor = await Doctor.findOne({ userId: req.user._id });
        if (!doctor) return res.status(404).json({ success: false, message: 'Doctor not found' });
        const payments = await Payment.find({ doctorId: doctor._id, status: 'success' })
            .populate('patientId', 'name email')
            .sort({ createdAt: -1 });
        const totalEarnings = payments.reduce((sum, p) => sum + p.amount, 0);
        const monthlyData = {};
        payments.forEach(p => {
            const month = new Date(p.createdAt).toLocaleString('default', { month: 'short', year: '2-digit' });
            monthlyData[month] = (monthlyData[month] || 0) + p.amount;
        });
        res.json({ success: true, totalEarnings, payments, monthlyData });
    } catch (err) {
        res.status(500).json({ success: false, message: err.message });
    }
};
