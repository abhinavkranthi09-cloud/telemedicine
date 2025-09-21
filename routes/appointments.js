const express = require('express');
const router = express.Router();
const Appointment = require('../models/Appointment');
const Doctor = require('../models/Doctor');
const Patient = require('../models/Patient');

// Book new appointment
router.post('/', async (req, res) => {
    const { patientId, doctorId, date, time, symptoms } = req.body;
    
    try {
        // Check if doctor exists
        const doctor = await Doctor.findById(doctorId);
        if (!doctor) return res.status(404).json({ message: 'Doctor not found' });

        // Check if patient exists
        const patient = await Patient.findById(patientId);
        if (!patient) return res.status(404).json({ message: 'Patient not found' });

        // Check if time slot is available
        const existingAppointment = await Appointment.findOne({ 
            doctor: doctorId, 
            date: date, 
            time: time 
        });
        
        if (existingAppointment) {
            return res.status(400).json({ message: 'Time slot already booked' });
        }

        const appointment = new Appointment({
            patient: patientId,
            doctor: doctorId,
            date: new Date(date),
            time: time,
            symptoms: symptoms,
            status: 'pending'
        });

        const newAppointment = await appointment.save();
        res.status(201).json(newAppointment);
    } catch (err) {
        res.status(400).json({ message: err.message });
    }
});

// Get appointments by patient
router.get('/patient/:id', async (req, res) => {
    try {
        const appointments = await Appointment.find({ patient: req.params.id })
            .populate('doctor', 'name specialty image');
        res.json(appointments);
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
});

module.exports = router;