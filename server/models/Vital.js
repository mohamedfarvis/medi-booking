const mongoose = require('mongoose');

const VitalSchema = new mongoose.Schema({
    patientId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true
    },
    type: {
        type: String,
        enum: ['Heart Rate', 'Blood Pressure', 'Weight', 'Glucose'],
        required: true
    },
    value: {
        type: String, // String to accommodate values like "120/80"
        required: true
    },
    unit: {
        type: String,
        required: true
    },
    date: {
        type: Date,
        default: Date.now
    }
}, { timestamps: true });

module.exports = mongoose.model('Vital', VitalSchema);
