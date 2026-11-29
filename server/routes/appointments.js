const router = require('express').Router();
const {
    bookAppointment, getPatientAppointments, getDoctorAppointments,
    updateStatus, cancelAppointment, rescheduleAppointment, payAppointment
} = require('../controllers/appointmentController');
const { protect, authorize } = require('../middleware/auth');

router.post('/', protect, authorize('patient'), bookAppointment);
router.get('/patient', protect, authorize('patient'), getPatientAppointments);
router.get('/doctor', protect, authorize('doctor'), getDoctorAppointments);
router.put('/:id/status', protect, authorize('doctor'), updateStatus);
router.put('/:id/cancel', protect, authorize('patient'), cancelAppointment);
router.put('/:id/reschedule', protect, authorize('patient'), rescheduleAppointment);
router.post('/:id/pay', protect, authorize('patient'), payAppointment);

module.exports = router;
