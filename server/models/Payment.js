const mongoose = require('mongoose');

const paymentSchema = new mongoose.Schema({
    appointmentId: { type: mongoose.Schema.Types.ObjectId, ref: 'Appointment', required: true },
    patientId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    doctorId: { type: mongoose.Schema.Types.ObjectId, ref: 'Doctor', required: true },
    amount: { type: Number, required: true },
    paymentMethod: { type: String, enum: ['card', 'cash', 'online'], default: 'card' },
    transactionId: { type: String, unique: true },
    status: { type: String, enum: ['success', 'failed', 'pending', 'refunded'], default: 'success' },
}, { timestamps: true });

module.exports = mongoose.model('Payment', paymentSchema);
