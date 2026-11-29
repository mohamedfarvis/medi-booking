const Feedback = require('../models/Feedback');
const Doctor = require('../models/Doctor');
const Appointment = require('../models/Appointment');

// @desc    Add feedback for a doctor
// @route   POST /api/feedback
// @access  Private (Patient)
exports.addFeedback = async (req, res) => {
    const { appointmentId, rating, comment } = req.body;

    const appointment = await Appointment.findById(appointmentId);
    if (!appointment) {
        return res.status(404).json({ success: false, message: 'Appointment not found' });
    }

    // Ensure the appointment is completed
    if (appointment.status !== 'completed') {
        return res.status(400).json({ success: false, message: 'Can only give feedback for completed appointments' });
    }

    // Ensure the patient is the one who had the appointment
    if (appointment.patientId.toString() !== req.user._id.toString()) {
        return res.status(401).json({ success: false, message: 'Not authorized to give feedback for this appointment' });
    }

    // Check if feedback already exists for this appointment
    const existingFeedback = await Feedback.findOne({ appointmentId });
    if (existingFeedback) {
        return res.status(400).json({ success: false, message: 'Feedback already provided for this appointment' });
    }

    const feedback = await Feedback.create({
        patientId: req.user._id,
        doctorId: appointment.doctorId,
        appointmentId,
        rating,
        comment
    });

    // Update Doctor rating
    const doctor = await Doctor.findById(appointment.doctorId);
    const feedbacks = await Feedback.find({ doctorId: appointment.doctorId });

    const totalReviews = feedbacks.length;
    const avgRating = feedbacks.reduce((acc, item) => item.rating + acc, 0) / totalReviews;

    doctor.rating = avgRating;
    doctor.totalReviews = totalReviews;
    await doctor.save();

    res.status(201).json({ success: true, data: feedback });
};

// @desc    Get all feedback for a doctor
// @route   GET /api/feedback/doctor/:doctorId
// @access  Public
exports.getDoctorFeedback = async (req, res) => {
    const feedbacks = await Feedback.find({ doctorId: req.params.doctorId })
        .populate('patientId', 'name profileImage')
        .sort('-createdAt');

    res.status(200).json({ success: true, data: feedbacks });
};

// @desc    Get patient's feedbacks
// @route   GET /api/feedback/my-feedback
// @access  Private (Patient)
exports.getPatientFeedback = async (req, res) => {
    const feedbacks = await Feedback.find({ patientId: req.user._id })
        .populate('doctorId', 'userId')
        .populate({
            path: 'doctorId',
            populate: { path: 'userId', select: 'name' }
        });

    res.status(200).json({ success: true, data: feedbacks });
};
