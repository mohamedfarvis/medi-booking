const router = require('express').Router();
const {
    getAllDoctors, getDoctorById, getMyProfile, updateProfile,
    setSlots, getSlots, getSpecializations, getEarnings
} = require('../controllers/doctorController');
const { protect, authorize } = require('../middleware/auth');

router.get('/', getAllDoctors);
router.get('/specializations', getSpecializations);
router.get('/me', protect, authorize('doctor'), getMyProfile);
router.put('/me', protect, authorize('doctor'), updateProfile);
router.put('/slots', protect, authorize('doctor'), setSlots);
router.get('/earnings', protect, authorize('doctor'), getEarnings);
router.get('/:id', getDoctorById);
router.get('/:id/slots', getSlots);

module.exports = router;
