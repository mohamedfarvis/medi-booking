const express = require('express');
const router = express.Router();
const { uploadRecord, getMyRecords, getRecordsByPatientId, deleteRecord } = require('../controllers/recordController');
const { protect, restrictTo } = require('../middleware/auth');
const upload = require('../middleware/upload');

router.use(protect);

router.post('/', upload.single('file'), uploadRecord);
router.get('/', getMyRecords);
router.get('/patient/:patientId', restrictTo('doctor', 'admin'), getRecordsByPatientId);
router.delete('/:id', deleteRecord);

module.exports = router;
