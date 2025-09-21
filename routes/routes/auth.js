const express = require('express');
const router = express.Router();
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const Patient = require('../models/Patient');
const config = require('../config');

// Patient registration
router.post('/register', async (req, res) => {
    const { name, email, password, phone, dob, gender } = req.body;

    try {
        // Check if patient exists
        let patient = await Patient.findOne({ email });
        if (patient) return res.status(400).json({ message: 'Patient already exists' });

        // Create new patient
        patient = new Patient({
            name,
            email,
            password,
            phone,
            dob,
            gender
        });

        // Hash password
        const salt = await bcrypt.genSalt(10);
        patient.password = await bcrypt.hash(password, salt);

        await patient.save();

        // Create JWT
        const payload = {
            patient: {
                id: patient.id
            }
        };

        jwt.sign(
            payload,
            config.jwtSecret,
            { expiresIn: 3600 },
            (err, token) => {
                if (err) throw err;
                res.json({ token });
            }
        );
    } catch (err) {
        console.error(err.message);
        res.status(500).send('Server error');
    }
});

// Patient login
router.post('/login', async (req, res) => {
    const { email, password } = req.body;

    try {
        // Check if patient exists
        let patient = await Patient.findOne({ email });
        if (!patient) return res.status(400).json({ message: 'Invalid credentials' });

        // Validate password
        const isMatch = await bcrypt.compare(password, patient.password);
        if (!isMatch) return res.status(400).json({ message: 'Invalid credentials' });

        // Create JWT
        const payload = {
            patient: {
                id: patient.id
            }
        };

        jwt.sign(
            payload,
            config.jwtSecret,
            { expiresIn: 3600 },
            (err, token) => {
                if (err) throw err;
                res.json({ token });
            }
        );
    } catch (err) {
        console.error(err.message);
        res.status(500).send('Server error');
    }
});

module.exports = router;