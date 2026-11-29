const express = require('express');
const router = express.Router();
const {
    getPharmacies, addPharmacy, updatePharmacy, deletePharmacy,
    getMedicines, addMedicine,
    placeOrder, getMyOrders,
    getPharmacyOrders, updateOrderStatus
} = require('../controllers/pharmacyController');
const { protect, restrictTo } = require('../middleware/auth');
const upload = require('../middleware/upload');

// Public/Authenticated access
router.use(protect);

router.get('/pharmacies', getPharmacies);
router.get('/medicines', getMedicines);

// Patient access
router.post('/orders', restrictTo('patient'), upload.single('prescription'), placeOrder);
router.get('/my-orders', restrictTo('patient'), getMyOrders);

// Admin access
router.post('/pharmacies', restrictTo('admin'), addPharmacy);
router.patch('/pharmacies/:id', restrictTo('admin'), updatePharmacy);
router.delete('/pharmacies/:id', restrictTo('admin'), deletePharmacy);
router.post('/medicines', restrictTo('pharmacist'), addMedicine);

// Pharmacist access
router.get('/pharmacy-orders', restrictTo('pharmacist'), getPharmacyOrders);
router.patch('/orders/:id/status', restrictTo('pharmacist'), updateOrderStatus);

module.exports = router;
