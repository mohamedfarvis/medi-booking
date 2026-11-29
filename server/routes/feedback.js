const express = require('express');
const router = express.Router();
const { addFeedback, getDoctorFeedback, getPatientFeedback } = require('../controllers/feedbackController');
const { protect, authorize } = require('../middleware/auth');

router.post('/', protect, authorize('patient'), addFeedback);
router.get('/doctor/:doctorId', getDoctorFeedback);
router.get('/my-feedback', protect, authorize('patient'), getPatientFeedback);

module.exports = router;
