const Doctor = require('../models/Doctor');

// @POST /api/ai/analyze
// Simple heuristic AI symptom analyzer
exports.analyzeSymptoms = async (req, res) => {
    try {
        const { symptoms } = req.body;
        if (!symptoms) {
            return res.status(400).json({ success: false, message: 'Please describe your symptoms' });
        }

        const input = symptoms.toLowerCase();

        // 1. Keyword mapping to specialties
        const mapping = {
            'Cardiologist': ['heart', 'chest pain', 'palpitation', 'pulse', 'bp', 'blood pressure', 'arrhythmia'],
            'Dermatologist': ['skin', 'rash', 'itch', 'acne', 'spot', 'mole', 'eczema', 'psoriasis'],
            'Ophthalmologist': ['eye', 'vision', 'blurry', 'blind', 'redness', 'glaucoma', 'cataract'],
            'Neurologist': ['headache', 'migraine', 'dizzy', 'nerve', 'seizure', 'numbness', 'tremor'],
            'Pediatrician': ['child', 'baby', 'infant', 'toddler', 'colic'],
            'Orthopedic': ['bone', 'joint', 'fracture', 'back pain', 'spine', 'knee', 'shoulder'],
            'ENT Specialist': ['ear', 'nose', 'throat', 'sinus', 'hearing', 'tinnitus', 'sore throat'],
            'Psychiatrist': ['anxiety', 'depression', 'mental', 'stress', 'mood', 'sleep', 'insomnia'],
            'Endocrinologist': ['diabetes', 'thyroid', 'hormone', 'sugar', 'metabolism', 'weight gain', 'weight loss'],
            'Gastroenterologist': ['stomach', 'digestion', 'abs', 'ulcer', 'acid', 'liver', 'nausea']
        };

        const recommendedSpecialties = [];
        for (const [specialty, keywords] of Object.entries(mapping)) {
            if (keywords.some(kw => input.includes(kw))) {
                recommendedSpecialties.push(specialty);
            }
        }

        // Default to General Physician if no match
        if (recommendedSpecialties.length === 0) {
            recommendedSpecialties.push('General Physician');
        }

        // 2. Find top doctors for these specialties
        const doctors = await Doctor.find({
            specialization: { $in: recommendedSpecialties }
        })
            .populate('userId', 'name email profileImage')
            .sort({ rating: -1 })
            .limit(5);

        // 3. Construct response
        res.json({
            success: true,
            analysis: {
                identifiedSpecialties: recommendedSpecialties,
                explanation: `Based on your description of "${symptoms}", we recommend consulting with a specialist in ${recommendedSpecialties.join(' or ')}.`,
                disclaimer: "DISCLAIMER: This is an AI-assisted heuristic tool and DOES NOT provide a medical diagnosis. Please consult a qualified doctor for clinical advice. In case of emergency, visit the nearest hospital immediately."
            },
            recommendations: doctors
        });

    } catch (err) {
        res.status(500).json({ success: false, message: err.message });
    }
};
