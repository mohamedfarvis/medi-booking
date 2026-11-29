const router = require('express').Router();
const { getStats, getDoctors, approveDoctor, deleteDoctor, getPatients, toggleBlock, getAllAppointments, getRevenue } = require('../controllers/adminController');
const { protect, authorize } = require('../middleware/auth');

const isAdmin = [protect, authorize('admin')];

router.get('/stats', ...isAdmin, getStats);
router.get('/doctors', ...isAdmin, getDoctors);
router.put('/doctors/:id/approve', ...isAdmin, approveDoctor);
router.delete('/doctors/:id', ...isAdmin, deleteDoctor);
router.get('/patients', ...isAdmin, getPatients);
router.put('/users/:id/block', ...isAdmin, toggleBlock);
router.get('/appointments', ...isAdmin, getAllAppointments);
router.get('/revenue', ...isAdmin, getRevenue);

// Emergency reseed (clears all data and reseeds) — dev use only
router.post('/reseed', async (req, res) => {
    const { forceSeed } = require('../utils/seeder');
    await forceSeed();
    res.json({ success: true, message: 'Database reseeded! Login with admin@medibook.com / admin123' });
});

module.exports = router;
