const mongoose = require('mongoose');

const MedicineSchema = new mongoose.Schema({
    pharmacyId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Pharmacy',
        required: true
    },
    name: {
        type: String,
        required: true,
        trim: true
    },
    description: {
        type: String,
        required: true
    },
    price: {
        type: Number,
        required: true
    },
    stock: {
        type: Number,
        default: 0
    },
    category: {
        type: String,
        enum: ['General', 'Pain Relief', 'Antibiotics', 'Respiratory', 'Heart', 'Vitamins', 'Other'],
        default: 'General'
    },
    image: {
        type: String,
        default: '/uploads/medicine-default.png'
    },
    isPrescriptionRequired: {
        type: Boolean,
        default: false
    }
}, { timestamps: true });

module.exports = mongoose.model('Medicine', MedicineSchema);
