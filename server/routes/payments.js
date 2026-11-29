const router = require('express').Router();
const { protect, authorize } = require('../middleware/auth');

router.get('/', protect, async (req, res) => {
    const Payment = require('../models/Payment');
    const payments = await Payment.find({ patientId: req.user._id }).sort({ createdAt: -1 });
    res.json({ success: true, payments });
});

module.exports = router;
