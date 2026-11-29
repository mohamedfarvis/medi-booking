const express = require('express');
const router = express.Router();
const { addVital, getPatientVitals, deleteVital, getVitalsByPatientId } = require('../controllers/vitalController');
const { protect } = require('../middleware/auth');

router.use(protect); // All vital routes require authentication

router.post('/', addVital);
router.get('/', getPatientVitals);
router.get('/patient/:patientId', getVitalsByPatientId);
router.delete('/:id', deleteVital);

module.exports = router;
