const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const dotenv = require('dotenv');
const path = require('path');

dotenv.config({ path: path.join(__dirname, '.env') });

const UserSchema = new mongoose.Schema({
    name: String,
    email: String,
    password: { type: String, select: true },
    role: String,
    pharmacyId: mongoose.Schema.Types.ObjectId,
    phone: String,
    isBlocked: { type: Boolean, default: false }
});

UserSchema.methods.matchPassword = async function (enteredPassword) {
    return await bcrypt.compare(enteredPassword, this.password);
};

const User = mongoose.model('User', UserSchema);

const fixPharmacist = async () => {
    try {
        console.log('Connecting to MongoDB...');
        await mongoose.connect(process.env.MONGO_URI);
        console.log('Connected.');

        let pharmacist = await User.findOne({ email: 'pharmacist@medibook.com' });

        if (pharmacist) {
            console.log('Found pharmacist user. Updating password...');
            const salt = await bcrypt.genSalt(12);
            pharmacist.password = await bcrypt.hash('pharmacist123', salt);
            await pharmacist.save();
            console.log('Password updated successfully.');
        } else {
            console.log('Pharmacist user not found. Creating new one...');
            const salt = await bcrypt.genSalt(12);
            const hashedPassword = await bcrypt.hash('pharmacist123', salt);

            // Need a pharmacy ID
            const db = mongoose.connection.db;
            const pharmacies = await db.collection('pharmacies').find().toArray();

            if (pharmacies.length === 0) {
                console.log('No pharmacies found. Cannot create pharmacist.');
            } else {
                pharmacist = await User.create({
                    name: 'Saman Kumara',
                    email: 'pharmacist@medibook.com',
                    password: hashedPassword,
                    role: 'pharmacist',
                    pharmacyId: pharmacies[0]._id,
                    phone: '+94 77 999 8888'
                });
                console.log('Pharmacist user created successfully.');
            }
        }

        console.log('Verification:');
        const verif = await User.findOne({ email: 'pharmacist@medibook.com' });
        console.log('Email:', verif.email);
        console.log('Role:', verif.role);
        const match = await verif.matchPassword('pharmacist123');
        console.log('Password Match Test:', match ? 'SUCCESS' : 'FAILURE');

        process.exit(0);
    } catch (err) {
        console.error('Error:', err);
        process.exit(1);
    }
};

fixPharmacist();
