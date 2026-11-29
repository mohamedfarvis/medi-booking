const Prescription = require('../models/Prescription');
const Appointment = require('../models/Appointment');

// @POST /api/prescriptions
exports.createPrescription = async (req, res) => {
    const { appointmentId, diagnosis, medicines, notes, followUpDate } = req.body;
    const appointment = await Appointment.findById(appointmentId);
    if (!appointment) return res.status(404).json({ success: false, message: 'Appointment not found' });

    appointment.status = 'completed';
    await appointment.save();

    const prescription = await Prescription.create({
        appointmentId,
        doctorId: appointment.doctorId,
        patientId: appointment.patientId,
        diagnosis,
        medicines: typeof medicines === 'string' ? JSON.parse(medicines) : medicines,
        notes,
        followUpDate,
        fileUrl: req.file ? `/uploads/${req.file.filename}` : undefined,
    });

    await prescription.populate([
        { path: 'doctorId', populate: { path: 'userId', select: 'name email profileImage' } },
        { path: 'patientId', select: 'name email phone' },
        { path: 'appointmentId', select: 'date time' }
    ]);

    res.status(201).json({ success: true, prescription });
};

// @GET /api/prescriptions/patient
exports.getPatientPrescriptions = async (req, res) => {
    const prescriptions = await Prescription.find({ patientId: req.user._id })
        .populate({ path: 'doctorId', populate: { path: 'userId', select: 'name email profileImage' } })
        .populate('patientId', 'name email phone')
        .populate('appointmentId', 'date time')
        .sort({ createdAt: -1 });
    res.json({ success: true, prescriptions });
};

// @GET /api/prescriptions/:id
exports.getPrescriptionById = async (req, res) => {
    const prescription = await Prescription.findById(req.params.id)
        .populate({ path: 'doctorId', populate: { path: 'userId', select: 'name email' } })
        .populate('patientId', 'name email phone')
        .populate('appointmentId', 'date time');
    if (!prescription) return res.status(404).json({ success: false, message: 'Not found' });
    res.json({ success: true, prescription });
};
