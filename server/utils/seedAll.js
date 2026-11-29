/**
 * Seeds ALL demo users (admin, doctors, patients) + doctors + appointments + payments
 * Run: node utils/seedAll.js
 */
const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const { v4: uuidv4 } = require('uuid');
require('dotenv').config({ path: require('path').join(__dirname, '../.env') });

const run = async () => {
    await mongoose.connect(process.env.MONGO_URI);
    console.log('✅ MongoDB Connected');

    // Load models
    const User = require('../models/User');
    const Doctor = require('../models/Doctor');
    const Appointment = require('../models/Appointment');
    const Payment = require('../models/Payment');

    // Wipe existing data
    await Promise.all([User.deleteMany({}), Doctor.deleteMany({}), Appointment.deleteMany({}), Payment.deleteMany({})]);
    console.log('🗑️  Cleared existing data');

    // ── Admin ──────────────────────────────────────────────
    await User.create({ name: 'Dr. Admin System', email: 'admin@medibook.com', password: 'admin123', role: 'admin', phone: '+94 11 234 5678' });

    // ── Doctors ────────────────────────────────────────────
    const pw_doc = await bcrypt.hash('doctor123', 12);
    const docData = [
        { name: 'Dr. Anura Perera', email: 'anura@medibook.com', phone: '+94 77 234 5678', spec: 'Cardiologist', exp: 8, fee: 2500, hosp: 'Colombo National Hospital', earn: 125000, rating: 4.8, reviews: 120 },
        { name: 'Dr. Priya Ratnayake', email: 'priya@medibook.com', phone: '+94 71 234 5678', spec: 'Dermatologist', exp: 12, fee: 3000, hosp: 'Asiri Central Hospital', earn: 180000, rating: 4.9, reviews: 98 },
        { name: 'Dr. Rajan Sivanathan', email: 'rajan@medibook.com', phone: '+94 76 234 5678', spec: 'Neurologist', exp: 15, fee: 4000, hosp: 'Nawaloka Hospital', earn: 200000, rating: 4.7, reviews: 75 },
        { name: 'Dr. Fathima Nawaz', email: 'fathima@medibook.com', phone: '+94 75 234 5678', spec: 'Pediatrician', exp: 6, fee: 2000, hosp: 'Lanka Hospital', earn: 90000, rating: 4.6, reviews: 150 },
        { name: 'Dr. Kasun Fernando', email: 'kasun@medibook.com', phone: '+94 78 234 5678', spec: 'Orthopedist', exp: 10, fee: 3500, hosp: 'Durdans Hospital', earn: 140000, rating: 4.8, reviews: 63 },
        { name: 'Dr. Amara Bandara', email: 'amara@medibook.com', phone: '+94 70 234 5678', spec: 'General Physician', exp: 20, fee: 1500, hosp: 'Hemas Hospital', earn: 75000, rating: 4.5, reviews: 200 },
    ];

    const slots = [
        { day: 'Monday', startTime: '09:00', endTime: '09:30' },
        { day: 'Monday', startTime: '10:00', endTime: '10:30' },
        { day: 'Tuesday', startTime: '11:00', endTime: '11:30' },
        { day: 'Wednesday', startTime: '14:00', endTime: '14:30' },
        { day: 'Thursday', startTime: '15:00', endTime: '15:30' },
        { day: 'Friday', startTime: '09:00', endTime: '09:30' },
    ];

    const docUsers = [];
    const docRecords = [];
    for (const d of docData) {
        const u = await User.create({ name: d.name, email: d.email, password: 'doctor123', role: 'doctor', phone: d.phone });
        docUsers.push(u);
        const dr = await Doctor.create({
            userId: u._id, specialization: d.spec, experience: d.exp,
            fees: d.fee, hospitalName: d.hosp, department: d.spec,
            bio: `Experienced ${d.spec} with over ${d.exp} years of clinical practice.`,
            qualifications: ['MBBS', 'MD', 'MRCP'],
            rating: d.rating, totalReviews: d.reviews,
            isApproved: true, totalEarnings: d.earn, availableSlots: slots,
        });
        docRecords.push(dr);
        console.log(`   ✅ Created doctor: ${d.name} (${d.email})`);
    }

    // ── Patients ───────────────────────────────────────────
    const patData = [
        { name: 'Mohamed Farvis', email: 'farvis@example.com', phone: '+94 77 111 2233' },
        { name: 'Nimal Silva', email: 'nimal@example.com', phone: '+94 76 222 3344' },
        { name: 'Ayesha Kamil', email: 'ayesha@example.com', phone: '+94 75 333 4455' },
        { name: 'Chamara Dissanayake', email: 'chamara@example.com', phone: '+94 71 444 5566' },
        { name: 'Isuru Jayawardena', email: 'isuru@example.com', phone: '+94 78 555 6677' },
    ];
    const patUsers = [];
    for (const p of patData) {
        const u = await User.create({ name: p.name, email: p.email, password: 'patient123', role: 'patient', phone: p.phone });
        patUsers.push(u);
    }
    console.log('   ✅ Created 5 patients');

    // ── Appointments ───────────────────────────────────────
    const statuses = ['completed', 'approved', 'pending', 'cancelled', 'completed'];
    const payStatuses = ['paid', 'paid', 'unpaid', 'refunded', 'paid'];
    const appts = [];
    for (let i = 0; i < patUsers.length; i++) {
        const a = await Appointment.create({
            patientId: patUsers[i]._id,
            doctorId: docRecords[i % docRecords.length]._id,
            date: `2026-02-${String(10 + i).padStart(2, '0')}`,
            time: '10:00',
            status: statuses[i],
            paymentStatus: payStatuses[i],
            symptoms: ['Chest pain', 'Skin rash', 'Headache', 'Fever', 'Back pain'][i],
        });
        appts.push(a);
    }
    console.log('   ✅ Created 5 appointments');

    // ── Payments ───────────────────────────────────────────
    const paidAppts = appts.filter(a => a.paymentStatus === 'paid');
    for (let i = 0; i < paidAppts.length; i++) {
        const a = paidAppts[i];
        await Payment.create({
            appointmentId: a._id,
            patientId: a.patientId,
            doctorId: a.doctorId,
            amount: docRecords[i % docRecords.length].fees,
            paymentMethod: ['card', 'online', 'card'][i % 3],
            transactionId: uuidv4(),
            status: 'success',
        });
    }
    console.log('   ✅ Created payments');

    console.log('\n━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
    console.log('🎉 ALL DONE! Demo credentials:');
    console.log('   Admin:   admin@medibook.com   / admin123');
    console.log('   Doctor:  anura@medibook.com   / doctor123');
    console.log('   Patient: farvis@example.com   / patient123');
    console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n');

    await mongoose.disconnect();
};

run().catch(err => { console.error('❌ Error:', err.message); process.exit(1); });
