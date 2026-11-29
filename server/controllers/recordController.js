const Record = require('../models/Record');
const fs = require('fs');
const path = require('path');

// @POST /api/records
// Upload a new medical record
exports.uploadRecord = async (req, res) => {
    try {
        if (!req.file) {
            return res.status(400).json({ success: false, message: 'Please upload a file' });
        }

        const { title, category, date } = req.body;
        const fileUrl = `/uploads/${req.file.filename}`;

        const record = await Record.create({
            patientId: req.user.id,
            title,
            category,
            fileUrl,
            date: date || Date.now()
        });

        res.status(201).json({ success: true, record });
    } catch (err) {
        res.status(500).json({ success: false, message: err.message });
    }
};

// @GET /api/records
// Get all records for the logged-in patient
exports.getMyRecords = async (req, res) => {
    try {
        const records = await Record.find({ patientId: req.user.id }).sort({ date: -1 });
        res.json({ success: true, records });
    } catch (err) {
        res.status(500).json({ success: false, message: err.message });
    }
};

// @GET /api/records/patient/:patientId
// Get all records for a specific patient (Doctor/Admin access)
exports.getRecordsByPatientId = async (req, res) => {
    try {
        // Verification of role is done via middleware, 
        // but we could add more checks here if needed.
        const records = await Record.find({ patientId: req.params.patientId }).sort({ date: -1 });
        res.json({ success: true, records });
    } catch (err) {
        res.status(500).json({ success: false, message: err.message });
    }
};

// @DELETE /api/records/:id
// Delete a record
exports.deleteRecord = async (req, res) => {
    try {
        const record = await Record.findById(req.params.id);

        if (!record) {
            return res.status(404).json({ success: false, message: 'Record not found' });
        }

        // Ensure ownership
        if (record.patientId.toString() !== req.user.id) {
            return res.status(401).json({ success: false, message: 'Not authorized' });
        }

        // Delete file from disk
        const filePath = path.join(__dirname, '..', record.fileUrl);
        if (fs.existsSync(filePath)) {
            fs.unlinkSync(filePath);
        }

        await record.deleteOne();
        res.json({ success: true, message: 'Record removed' });
    } catch (err) {
        res.status(500).json({ success: false, message: err.message });
    }
};
