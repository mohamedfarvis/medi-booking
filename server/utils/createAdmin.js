/**
 * Run this once to create/reset the admin account:
 *   node utils/createAdmin.js
 */
const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
require('dotenv').config({ path: require('path').join(__dirname, '../.env') });

const userSchema = new mongoose.Schema({
    name: String,
    email: { type: String, unique: true },
    password: String,
    role: { type: String, default: 'patient' },
    phone: String,
    isBlocked: { type: Boolean, default: false },
    resetPasswordToken: String,
    resetPasswordExpire: Date,
    profileImage: String,
}, { timestamps: true });

const User = mongoose.models.User || mongoose.model('User', userSchema);

const run = async () => {
    await mongoose.connect(process.env.MONGO_URI);
    console.log('✅ MongoDB Connected');

    const hashedPw = await bcrypt.hash('admin123', 12);

    const result = await User.findOneAndUpdate(
        { email: 'admin@medibook.com' },
        { name: 'Dr. Admin System', email: 'admin@medibook.com', password: hashedPw, role: 'admin', phone: '+94 11 234 5678' },
        { upsert: true, new: true }
    );

    console.log('✅ Admin account ready!');
    console.log('   Email:    admin@medibook.com');
    console.log('   Password: admin123');
    console.log('   Role:     admin');
    await mongoose.disconnect();
};

run().catch(err => { console.error('❌', err.message); process.exit(1); });
