const Vital = require('../models/Vital');

// @POST /api/vitals
// Create a new vital reading
exports.addVital = async (req, res) => {
    try {
        const { type, value, unit, date } = req.body;
        const patientId = req.user.id;

        const vital = await Vital.create({
            patientId,
            type,
            value,
            unit,
            date: date || Date.now()
        });

        res.status(201).json({ success: true, vital });
    } catch (err) {
        res.status(500).json({ success: false, message: err.message });
    }
};

// @GET /api/vitals
// Get all vitals for the logged-in patient
exports.getPatientVitals = async (req, res) => {
    try {
        const vitals = await Vital.find({ patientId: req.user.id }).sort({ date: -1 });
        res.json({ success: true, vitals });
    } catch (err) {
        res.status(500).json({ success: false, message: err.message });
    }
};

// @DELETE /api/vitals/:id
// Delete a vital reading
exports.deleteVital = async (req, res) => {
    try {
        const vital = await Vital.findById(req.params.id);

        if (!vital) {
            return res.status(404).json({ success: false, message: 'Reading not found' });
        }

        // Ensure user owns this reading
        if (vital.patientId.toString() !== req.user.id) {
            return res.status(401).json({ success: false, message: 'Not authorized' });
        }

        await vital.deleteOne();
        res.json({ success: true, message: 'Reading removed' });
    } catch (err) {
        res.status(500).json({ success: false, message: err.message });
    }
};

// @GET /api/vitals/patient/:patientId
// Get vitals for a specific patient (for Doctors/Admin)
exports.getVitalsByPatientId = async (req, res) => {
    try {
        if (req.user.role === 'patient') {
            return res.status(403).json({ success: false, message: 'Not authorized' });
        }

        const vitals = await Vital.find({ patientId: req.params.patientId }).sort({ date: -1 });
        res.json({ success: true, vitals });
    } catch (err) {
        res.status(500).json({ success: false, message: err.message });
    }
};
