const jwt = require('jsonwebtoken');
const crypto = require('crypto');
const User = require('../models/User');
const Doctor = require('../models/Doctor');

const generateToken = (id) => jwt.sign({ id }, process.env.JWT_SECRET, { expiresIn: process.env.JWT_EXPIRE || '7d' });

// @POST /api/auth/register
exports.register = async (req, res) => {
    try {
        const { name, email, password, role, phone } = req.body;

        if (!name || !email || !password) {
            return res.status(400).json({ success: false, message: 'Name, email and password are required' });
        }

        const exists = await User.findOne({ email });
        if (exists) return res.status(400).json({ success: false, message: 'Email already registered' });

        const user = await User.create({ name, email, password, role: role || 'patient', phone });

        // If doctor, create a basic doctor profile so they can access /doctor/me
        if (user.role === 'doctor') {
            await Doctor.create({
                userId: user._id,
                specialization: 'General Physician',
                experience: 0,
                fees: 1000,
                hospitalName: 'Not Set',
                availableSlots: [],
                isApproved: false,
            });
        }

        const token = generateToken(user._id);
        res.status(201).json({
            success: true,
            token,
            user: { _id: user._id, name: user.name, email: user.email, role: user.role, profileImage: user.profileImage },
        });
    } catch (err) {
        console.error('Register error:', err.message);
        res.status(500).json({ success: false, message: err.message || 'Registration failed' });
    }
};

// @POST /api/auth/login
exports.login = async (req, res) => {
    try {
        const { email, password } = req.body;
        if (!email || !password) return res.status(400).json({ success: false, message: 'Please provide email and password' });
        const user = await User.findOne({ email });
        if (!user || !(await user.matchPassword(password))) {
            return res.status(401).json({ success: false, message: 'Invalid email or password' });
        }
        if (user.isBlocked) return res.status(403).json({ success: false, message: 'Account blocked. Contact admin.' });
        const token = generateToken(user._id);
        res.json({ success: true, token, user: { _id: user._id, name: user.name, email: user.email, role: user.role, profileImage: user.profileImage } });
    } catch (err) {
        res.status(500).json({ success: false, message: err.message || 'Login failed' });
    }
};

// @POST /api/auth/forgot-password
exports.forgotPassword = async (req, res) => {
    try {
        const user = await User.findOne({ email: req.body.email });
        if (!user) return res.status(404).json({ success: false, message: 'No user with that email' });
        const resetToken = crypto.randomBytes(20).toString('hex');
        user.resetPasswordToken = crypto.createHash('sha256').update(resetToken).digest('hex');
        user.resetPasswordExpire = Date.now() + 10 * 60 * 1000;
        await user.save({ validateBeforeSave: false });

        try {
            const nodemailer = require('nodemailer');
            const transporter = nodemailer.createTransport({
                service: 'Gmail',
                auth: { user: process.env.EMAIL_USER, pass: process.env.EMAIL_PASS },
            });
            const resetUrl = `${process.env.CLIENT_URL}/reset-password/${resetToken}`;
            await transporter.sendMail({
                from: process.env.EMAIL_USER,
                to: user.email,
                subject: 'MediBook – Password Reset',
                html: `<h2>Password Reset</h2><p>Click <a href="${resetUrl}">here</a> to reset your password. Expires in 10 minutes.</p>`,
            });
            res.json({ success: true, message: 'Password reset email sent' });
        } catch (emailErr) {
            user.resetPasswordToken = undefined;
            user.resetPasswordExpire = undefined;
            await user.save({ validateBeforeSave: false });
            res.status(500).json({ success: false, message: 'Email could not be sent' });
        }
    } catch (err) {
        res.status(500).json({ success: false, message: err.message });
    }
};

// @PUT /api/auth/reset-password/:token
exports.resetPassword = async (req, res) => {
    try {
        const hashed = crypto.createHash('sha256').update(req.params.token).digest('hex');
        const user = await User.findOne({ resetPasswordToken: hashed, resetPasswordExpire: { $gt: Date.now() } });
        if (!user) return res.status(400).json({ success: false, message: 'Invalid or expired token' });
        user.password = req.body.password;
        user.resetPasswordToken = undefined;
        user.resetPasswordExpire = undefined;
        await user.save();
        const token = generateToken(user._id);
        res.json({ success: true, token, message: 'Password reset successful' });
    } catch (err) {
        res.status(500).json({ success: false, message: err.message });
    }
};

// @GET /api/auth/me
exports.getMe = async (req, res) => {
    const user = await User.findById(req.user.id).select('-password');
    res.json({ success: true, user });
};
