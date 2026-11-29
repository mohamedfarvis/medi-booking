const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const User = require('../models/User');
const Doctor = require('../models/Doctor');
const Appointment = require('../models/Appointment');
const Payment = require('../models/Payment');
const Pharmacy = require('../models/Pharmacy');
const Medicine = require('../models/Medicine');
const { v4: uuidv4 } = require('uuid');

const seedData = async () => {
    try {
        // Always check - if data already seeded and admin password is correct, skip
        const adminExists = await User.findOne({ email: 'admin@medibook.com' });
        if (adminExists) {
            // Check if pharmacies are seeded, if not, seed them
            const pharmaCount = await Pharmacy.countDocuments();
            if (pharmaCount === 0) {
                console.log('🌱 Adding Pharmacy mock data...');
                const pharmacies = await Pharmacy.insertMany([
                    { name: 'MediCentral Pharmacy', location: '123 Health Ave, Colombo', contactNumber: '+94 11 999 0001', email: 'central@pharmacy.com', description: 'Your destination for all general prescription meds.' },
                    { name: 'City Drug Store', location: '45 Main Street, Kandy', contactNumber: '+94 81 999 0002', email: 'city@pharmacy.com', description: 'Fast and reliable medicine delivery.' }
                ]);

                // Create Demo Pharmacist
                await User.create({
                    name: 'Saman Kumara',
                    email: 'pharmacist@medibook.com',
                    password: 'pharmacist123',
                    role: 'pharmacist',
                    pharmacyId: pharmacies[0]._id,
                    phone: '+94 77 999 8888'
                });

                await Medicine.insertMany([
                    { pharmacyId: pharmacies[0]._id, name: 'Amoxicillin 500mg', description: 'Common antibiotic for bacterial infections.', price: 15.50, stock: 100, category: 'Antibiotics' },
                    { pharmacyId: pharmacies[0]._id, name: 'Paracetamol 500mg', description: 'Relieves pain and reduces fever.', price: 5.00, stock: 500, category: 'Pain Relief' },
                    { pharmacyId: pharmacies[1]._id, name: 'Salbutamol Inhaler', description: 'Fast-acting relief for asthma.', price: 25.00, stock: 50, category: 'Respiratory' },
                    { pharmacyId: pharmacies[1]._id, name: 'Vitamin C 1000mg', description: 'Boosts immune system.', price: 12.00, stock: 200, category: 'Vitamins' }
                ]);
                console.log('✅ Pharmacy data seeded.');
            }

            // Check if Pharmacist exists
            const pharmacistExists = await User.findOne({ email: 'pharmacist@medibook.com' });
            if (!pharmacistExists) {
                console.log('🌱 Adding demo pharmacist...');
                const pharmacies = await Pharmacy.find();
                if (pharmacies.length > 0) {
                    await User.create({
                        name: 'Saman Kumara',
                        email: 'pharmacist@medibook.com',
                        password: 'pharmacist123',
                        role: 'pharmacist',
                        pharmacyId: pharmacies[0]._id,
                        phone: '+94 77 999 8888'
                    });
                    console.log('✅ Pharmacist account created.');
                }
            }
            console.log('ℹ️  Database already seeded. Admin: admin@medibook.com / admin123');
            return;
        }

        console.log('🌱 Seeding mock data...');

        // Create Admin (via User.create so pre-save hook hashes password)
        await User.create({
            name: 'Dr. Admin System',
            email: 'admin@medibook.com',
            password: 'admin123',
            role: 'admin',
            phone: '+94 11 234 5678',
        });

        // Create Doctors (pre-hash since using insertMany which bypasses hooks)
        const doctorUsers = await User.insertMany([
            { name: 'Dr. Anura Perera', email: 'anura@medibook.com', password: await bcrypt.hash('doctor123', 12), role: 'doctor', phone: '+94 77 234 5678' },
            { name: 'Dr. Priya Ratnayake', email: 'priya@medibook.com', password: await bcrypt.hash('doctor123', 12), role: 'doctor', phone: '+94 71 234 5678' },
            { name: 'Dr. Rajan Sivanathan', email: 'rajan@medibook.com', password: await bcrypt.hash('doctor123', 12), role: 'doctor', phone: '+94 76 234 5678' },
            { name: 'Dr. Fathima Nawaz', email: 'fathima@medibook.com', password: await bcrypt.hash('doctor123', 12), role: 'doctor', phone: '+94 75 234 5678' },
            { name: 'Dr. Kasun Fernando', email: 'kasun@medibook.com', password: await bcrypt.hash('doctor123', 12), role: 'doctor', phone: '+94 78 234 5678' },
            { name: 'Dr. Amara Bandara', email: 'amara@medibook.com', password: await bcrypt.hash('doctor123', 12), role: 'doctor', phone: '+94 70 234 5678' },
        ]);

        const specializations = ['Cardiologist', 'Dermatologist', 'Neurologist', 'Pediatrician', 'Orthopedist', 'General Physician'];
        const hospitals = ['Colombo National Hospital', 'Asiri Central Hospital', 'Nawaloka Hospital', 'Lanka Hospital', 'Durdans Hospital', 'Hemas Hospital'];
        const slots = [
            { day: 'Monday', startTime: '09:00', endTime: '09:30' },
            { day: 'Monday', startTime: '10:00', endTime: '10:30' },
            { day: 'Tuesday', startTime: '11:00', endTime: '11:30' },
            { day: 'Wednesday', startTime: '14:00', endTime: '14:30' },
            { day: 'Thursday', startTime: '15:00', endTime: '15:30' },
            { day: 'Friday', startTime: '09:00', endTime: '09:30' },
        ];

        const doctors = await Doctor.insertMany(doctorUsers.map((u, i) => ({
            userId: u._id,
            specialization: specializations[i],
            experience: [8, 12, 15, 6, 10, 20][i],
            fees: [2500, 3000, 4000, 2000, 3500, 1500][i],
            availableSlots: slots,
            hospitalName: hospitals[i],
            department: specializations[i],
            bio: `Experienced ${specializations[i]} with over ${[8, 12, 15, 6, 10, 20][i]} years of clinical practice.`,
            qualifications: ['MBBS', 'MD', 'MRCP'],
            rating: [4.8, 4.9, 4.7, 4.6, 4.8, 4.5][i],
            totalReviews: [120, 98, 75, 150, 63, 200][i],
            isApproved: true,
            totalEarnings: [125000, 180000, 200000, 90000, 140000, 75000][i],
        })));

        // Create Patients
        const patients = await User.insertMany([
            { name: 'Mohamed Farvis', email: 'farvis@example.com', password: await bcrypt.hash('patient123', 12), role: 'patient', phone: '+94 77 111 2233' },
            { name: 'Nimal Silva', email: 'nimal@example.com', password: await bcrypt.hash('patient123', 12), role: 'patient', phone: '+94 76 222 3344' },
            { name: 'Ayesha Kamil', email: 'ayesha@example.com', password: await bcrypt.hash('patient123', 12), role: 'patient', phone: '+94 75 333 4455' },
            { name: 'Chamara Dissanayake', email: 'chamara@example.com', password: await bcrypt.hash('patient123', 12), role: 'patient', phone: '+94 71 444 5566' },
            { name: 'Isuru Jayawardena', email: 'isuru@example.com', password: await bcrypt.hash('patient123', 12), role: 'patient', phone: '+94 78 555 6677' },
        ]);

        // Create Pharmacies
        const pharmacies = await Pharmacy.insertMany([
            { name: 'MediCentral Pharmacy', location: '123 Health Ave, Colombo', contactNumber: '+94 11 999 0001', email: 'central@pharmacy.com', description: 'Your destination for all general prescription meds.' },
            { name: 'City Drug Store', location: '45 Main Street, Kandy', contactNumber: '+94 81 999 0002', email: 'city@pharmacy.com', description: 'Fast and reliable medicine delivery.' }
        ]);

        // Create Pharmacist for first pharmacy
        await User.create({
            name: 'Saman Kumara',
            email: 'pharmacist@medibook.com',
            password: 'pharmacist123',
            role: 'pharmacist',
            pharmacyId: pharmacies[0]._id,
            phone: '+94 77 999 8888'
        });

        await Medicine.insertMany([
            { pharmacyId: pharmacies[0]._id, name: 'Amoxicillin 500mg', description: 'Common antibiotic for bacterial infections.', price: 15.50, stock: 100, category: 'Antibiotics' },
            { pharmacyId: pharmacies[0]._id, name: 'Paracetamol 500mg', description: 'Relieves pain and reduces fever.', price: 5.00, stock: 500, category: 'Pain Relief' },
            { pharmacyId: pharmacies[1]._id, name: 'Salbutamol Inhaler', description: 'Fast-acting relief for asthma.', price: 25.00, stock: 50, category: 'Respiratory' },
            { pharmacyId: pharmacies[1]._id, name: 'Vitamin C 1000mg', description: 'Boosts immune system.', price: 12.00, stock: 200, category: 'Vitamins' }
        ]);

        // Appointments
        const statuses = ['completed', 'approved', 'pending', 'cancelled', 'completed'];
        const payStatuses = ['paid', 'paid', 'unpaid', 'refunded', 'paid'];
        const appointments = await Appointment.insertMany(patients.map((p, i) => ({
            patientId: p._id,
            doctorId: doctors[i % doctors.length]._id,
            date: `2026-02-${String(10 + i).padStart(2, '0')}`,
            time: '10:00',
            status: statuses[i],
            paymentStatus: payStatuses[i],
            symptoms: ['Chest pain', 'Skin rash', 'Headache', 'Fever', 'Back pain'][i],
        })));

        // Payments
        await Payment.insertMany(
            appointments.filter(a => a.paymentStatus === 'paid').map((a, i) => ({
                appointmentId: a._id,
                patientId: a.patientId,
                doctorId: a.doctorId,
                amount: doctors[i % doctors.length].fees,
                paymentMethod: ['card', 'online', 'card'][i % 3],
                transactionId: uuidv4(),
                status: 'success',
            }))
        );

        console.log('✅ Mock data seeded successfully!');
        console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
        console.log('📋 Demo Login Credentials:');
        console.log('   👤 Admin:   admin@medibook.com  / admin123');
        console.log('   👨‍⚕️ Doctor:  anura@medibook.com  / doctor123');
        console.log('   🧑 Patient: farvis@example.com  / patient123');
        console.log('   💊 Pharmacist: pharmacist@medibook.com / pharmacist123');
        console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
    } catch (err) {
        console.error('❌ Seeder error:', err.message);
    }
};

// Force reseed - clears all data and re-seeds (call manually if needed)
const forceSeed = async () => {
    try {
        console.log('🔄 Force reseeding - clearing existing data...');
        await User.deleteMany({});
        await Doctor.deleteMany({});
        await Appointment.deleteMany({});
        await Payment.deleteMany({});
        await Pharmacy.deleteMany({});
        await Medicine.deleteMany({});
        // Reset the adminExists check by proceeding
        await seedData();
    } catch (err) {
        console.error('❌ Force seed error:', err.message);
    }
};

module.exports = seedData;
module.exports.forceSeed = forceSeed;
