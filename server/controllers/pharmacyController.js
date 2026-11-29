const Pharmacy = require('../models/Pharmacy');
const Medicine = require('../models/Medicine');
const PharmacyOrder = require('../models/PharmacyOrder');

// ── Admin: Pharmacy Management ───────────────────────────────────────────

exports.addPharmacy = async (req, res) => {
    try {
        const pharmacy = await Pharmacy.create(req.body);
        res.status(201).json({ success: true, pharmacy });
    } catch (err) {
        res.status(500).json({ success: false, message: err.message });
    }
};

exports.getPharmacies = async (req, res) => {
    try {
        const pharmacies = await Pharmacy.find({});
        res.json({ success: true, pharmacies });
    } catch (err) {
        res.status(500).json({ success: false, message: err.message });
    }
};

exports.updatePharmacy = async (req, res) => {
    try {
        const pharmacy = await Pharmacy.findByIdAndUpdate(req.params.id, req.body, { new: true });
        res.json({ success: true, pharmacy });
    } catch (err) {
        res.status(500).json({ success: false, message: err.message });
    }
};

exports.deletePharmacy = async (req, res) => {
    try {
        await Pharmacy.findByIdAndDelete(req.params.id);
        res.json({ success: true, message: 'Pharmacy deleted' });
    } catch (err) {
        res.status(500).json({ success: false, message: err.message });
    }
};

// ── Pharmacy: Medicine Management ─────────────────────────────────────────

exports.addMedicine = async (req, res) => {
    try {
        const medicineData = { ...req.body };
        // If pharmacist, force medicine to their pharmacy
        if (req.user.role === 'pharmacist') {
            medicineData.pharmacyId = req.user.pharmacyId;
        }

        const medicine = await Medicine.create(medicineData);
        res.status(201).json({ success: true, medicine });
    } catch (err) {
        res.status(500).json({ success: false, message: err.message });
    }
};

exports.getMedicines = async (req, res) => {
    try {
        const filters = {};
        if (req.query.pharmacyId) filters.pharmacyId = req.query.pharmacyId;
        if (req.query.category) filters.category = req.query.category;

        const medicines = await Medicine.find(filters).populate('pharmacyId', 'name');
        res.json({ success: true, medicines });
    } catch (err) {
        res.status(500).json({ success: false, message: err.message });
    }
};

// ── Order Management ───────────────────────────────────────────────────

exports.placeOrder = async (req, res) => {
    try {
        let { pharmacyId, items, shippingAddress, contactNumber, prescriptionId, paymentMethod } = req.body;

        // Handle stringified items from FormData
        if (typeof items === 'string') {
            try {
                items = JSON.parse(items);
            } catch (err) {
                return res.status(400).json({ success: false, message: 'Invalid items format' });
            }
        }

        let totalAmount = 0;
        for (const item of items) {
            const medicine = await Medicine.findById(item.medicineId);
            if (!medicine || medicine.stock < item.quantity) {
                return res.status(400).json({ success: false, message: `Insufficient stock for ${item.name}` });
            }
            totalAmount += item.price * item.quantity;

            // Reduce stock
            medicine.stock -= item.quantity;
            await medicine.save();
        }

        const order = await PharmacyOrder.create({
            patientId: req.user.id,
            pharmacyId,
            items,
            totalAmount,
            shippingAddress,
            contactNumber,
            prescriptionId,
            paymentMethod: paymentMethod || 'Cash on Delivery',
            customPrescription: req.file ? req.file.path : undefined
        });

        res.status(201).json({ success: true, order });
    } catch (err) {
        res.status(500).json({ success: false, message: err.message });
    }
};

exports.getMyOrders = async (req, res) => {
    try {
        const orders = await PharmacyOrder.find({ patientId: req.user.id })
            .populate('pharmacyId', 'name location')
            .sort({ createdAt: -1 });
        res.json({ success: true, orders });
    } catch (err) {
        res.status(500).json({ success: false, message: err.message });
    }
};

exports.getPharmacyOrders = async (req, res) => {
    try {
        const query = { pharmacyId: req.user.pharmacyId };
        const orders = await PharmacyOrder.find(query)
            .populate('patientId', 'name email phone')
            .populate('prescriptionId')
            .sort({ createdAt: -1 });
        res.json({ success: true, orders });
    } catch (err) {
        res.status(500).json({ success: false, message: err.message });
    }
};

exports.updateOrderStatus = async (req, res) => {
    try {
        const { status } = req.body;
        const order = await PharmacyOrder.findByIdAndUpdate(req.params.id, { status }, { new: true });
        res.json({ success: true, order });
    } catch (err) {
        res.status(500).json({ success: false, message: err.message });
    }
};
