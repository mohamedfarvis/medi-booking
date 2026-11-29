const Appointment = require('../models/Appointment');
const Doctor = require('../models/Doctor');
const Payment = require('../models/Payment');
const { v4: uuidv4 } = require('uuid');

// @POST /api/appointments — Book appointment
exports.bookAppointment = async (req, res) => {
    try {
        const { doctorId, date, time, symptoms } = req.body;

        // doctorId from the URL may be either the Doctor._id or the User._id
        // Try finding by Doctor._id first, then fall back to userId
        let doctor = await Doctor.findById(doctorId);
        if (!doctor) {
            doctor = await Doctor.findOne({ userId: doctorId });
        }
        if (!doctor) return res.status(404).json({ success: false, message: 'Doctor not found' });
        if (!doctor.isApproved) return res.status(400).json({ success: false, message: 'Doctor not yet approved' });

        // Check for duplicate booking
        const existing = await Appointment.findOne({
            doctorId: doctor._id,
            date,
            time,
            status: { $nin: ['rejected', 'cancelled'] },
        });
        if (existing) return res.status(400).json({ success: false, message: 'This slot is already booked. Please choose another time.' });

        const appointment = await Appointment.create({
            patientId: req.user._id,
            doctorId: doctor._id,   // always store the Doctor collection _id
            date,
            time,
            symptoms,
        });

        // Populate doctor info before responding
        await appointment.populate({ path: 'doctorId', populate: { path: 'userId', select: 'name' } });

        res.status(201).json({ success: true, appointment });
    } catch (err) {
        console.error('bookAppointment error:', err.message);
        res.status(500).json({ success: false, message: err.message || 'Booking failed' });
    }
};

// @GET /api/appointments/patient — Patient's appointments
exports.getPatientAppointments = async (req, res) => {
    try {
        const appointments = await Appointment.find({ patientId: req.user._id })
            .populate({ path: 'doctorId', populate: { path: 'userId', select: 'name email profileImage' } })
            .sort({ createdAt: -1 });
        res.json({ success: true, appointments });
    } catch (err) {
        res.status(500).json({ success: false, message: err.message });
    }
};

// @GET /api/appointments/doctor — Doctor's appointments
exports.getDoctorAppointments = async (req, res) => {
    try {
        const doctor = await Doctor.findOne({ userId: req.user._id });
        if (!doctor) return res.status(404).json({ success: false, message: 'Doctor profile not found' });
        const appointments = await Appointment.find({ doctorId: doctor._id })
            .populate('patientId', 'name email profileImage phone')
            .populate({ path: 'doctorId', populate: { path: 'userId', select: 'name' } })
            .sort({ createdAt: -1 });
        res.json({ success: true, appointments });
    } catch (err) {
        res.status(500).json({ success: false, message: err.message });
    }
};

// @PUT /api/appointments/:id/status — Doctor updates status
exports.updateStatus = async (req, res) => {
    try {
        const { status } = req.body;
        const updateData = { status };

        if (status === 'approved') {
            updateData.meetingLink = `medibook-${req.params.id}-${Math.random().toString(36).slice(2, 7)}`;
        }

        const appointment = await Appointment.findByIdAndUpdate(req.params.id, updateData, { new: true });
        if (!appointment) return res.status(404).json({ success: false, message: 'Appointment not found' });
        res.json({ success: true, appointment });
    } catch (err) {
        res.status(500).json({ success: false, message: err.message });
    }
};

// @PUT /api/appointments/:id/cancel — Patient cancels
exports.cancelAppointment = async (req, res) => {
    try {
        const appointment = await Appointment.findOne({ _id: req.params.id, patientId: req.user._id });
        if (!appointment) return res.status(404).json({ success: false, message: 'Appointment not found' });
        appointment.status = 'cancelled';
        appointment.cancelReason = req.body.reason || '';
        await appointment.save();
        res.json({ success: true, appointment });
    } catch (err) {
        res.status(500).json({ success: false, message: err.message });
    }
};

// @PUT /api/appointments/:id/reschedule
exports.rescheduleAppointment = async (req, res) => {
    try {
        const { date, time } = req.body;
        const appointment = await Appointment.findOneAndUpdate(
            { _id: req.params.id, patientId: req.user._id },
            { date, time, status: 'pending' },
            { new: true }
        );
        if (!appointment) return res.status(404).json({ success: false, message: 'Not found' });
        res.json({ success: true, appointment });
    } catch (err) {
        res.status(500).json({ success: false, message: err.message });
    }
};

// @POST /api/appointments/:id/pay
exports.payAppointment = async (req, res) => {
    try {
        const { paymentMethod } = req.body;
        const appointment = await Appointment.findById(req.params.id).populate('doctorId');
        if (!appointment) return res.status(404).json({ success: false, message: 'Appointment not found' });

        appointment.paymentStatus = 'paid';
        appointment.status = 'approved';
        appointment.meetingLink = `medibook-${appointment._id}-${Math.random().toString(36).slice(2, 7)}`;
        await appointment.save();

        const payment = await Payment.create({
            appointmentId: appointment._id,
            patientId: req.user._id,
            doctorId: appointment.doctorId._id,
            amount: appointment.doctorId.fees,
            paymentMethod: paymentMethod || 'card',
            transactionId: uuidv4(),
            status: 'success',
        });

        await Doctor.findByIdAndUpdate(appointment.doctorId._id, { $inc: { totalEarnings: appointment.doctorId.fees } });
        res.json({ success: true, payment, appointment });
    } catch (err) {
        console.error('payAppointment error:', err.message);
        res.status(500).json({ success: false, message: err.message || 'Payment failed' });
    }
};
