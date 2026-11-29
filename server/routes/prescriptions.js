const router = require('express').Router();
const { createPrescription, getPatientPrescriptions, getPrescriptionById } = require('../controllers/prescriptionController');
const { protect, authorize } = require('../middleware/auth');
const upload = require('../middleware/upload');

router.post('/', protect, authorize('doctor'), upload.single('file'), createPrescription);
router.get('/patient', protect, authorize('patient'), getPatientPrescriptions);
router.get('/:id', protect, getPrescriptionById);

module.exports = router;
