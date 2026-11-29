const User = require('../models/User');

// @GET /api/users/profile
exports.getProfile = async (req, res) => {
    const user = await User.findById(req.user._id).select('-password');
    res.json({ success: true, user });
};

// @PUT /api/users/profile
exports.updateProfile = async (req, res) => {
    try {
        const { name, phone } = req.body;
        const updates = { name, phone };

        if (req.file) {
            updates.profileImage = `/uploads/${req.file.filename}`;
        }

        const user = await User.findByIdAndUpdate(req.user._id, updates, { new: true }).select('-password');
        res.json({ success: true, user });
    } catch (err) {
        res.status(500).json({ success: false, message: err.message });
    }
};

// @PUT /api/users/change-password
exports.changePassword = async (req, res) => {
    const user = await User.findById(req.user._id);
    const { currentPassword, newPassword } = req.body;
    if (!(await user.matchPassword(currentPassword))) {
        return res.status(400).json({ success: false, message: 'Current password is incorrect' });
    }
    user.password = newPassword;
    await user.save();
    res.json({ success: true, message: 'Password updated successfully' });
};

// @GET /api/users/:id
exports.getUserById = async (req, res) => {
    try {
        const user = await User.findById(req.params.id).select('-password');
        if (!user) return res.status(404).json({ success: false, message: 'User not found' });
        res.json({ success: true, user });
    } catch (err) {
        res.status(500).json({ success: false, message: err.message });
    }
};
