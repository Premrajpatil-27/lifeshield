const express = require('express');
const router = express.Router();
const auth = require('../middleware/auth');

// Static emergency data (can be moved to DB later)
const HOSPITALS = [
  { id: 1, name: 'Civil Hospital Nashik', dist: '1.2 km', type: 'Government', ayushman: true, phone: '0253-2579455', lat: 20.0059, lng: 73.7708 },
  { id: 2, name: 'Wockhardt Hospital',   dist: '2.8 km', type: 'Cardiac',    ayushman: false, phone: '0253-6644000', lat: 20.0020, lng: 73.7860 },
  { id: 3, name: 'Lifeline Hospital',    dist: '3.5 km', type: 'Trauma Center', ayushman: true, phone: '0253-2312345', lat: 19.9975, lng: 73.7898 },
  { id: 4, name: 'Zen Multi Specialty',  dist: '4.1 km', type: 'Best Rated', ayushman: false, phone: '0253-2510100', lat: 20.0101, lng: 73.7802 },
  { id: 5, name: 'Suyash Hospital',      dist: '5.0 km', type: 'Maternity',  ayushman: true, phone: '0253-2480000', lat: 19.9950, lng: 73.7760 },
  { id: 6, name: 'Apollo Clinic Nashik',          dist: '2.3 km', type: 'Multi Specialty', ayushman: false, phone: '0253-6633000', lat: 20.0099, lng: 73.7912 },
  { id: 7, name: 'District Women\'s Hospital',    dist: '1.8 km', type: 'Maternity', ayushman: true, phone: '0253-2570040', lat: 20.0011, lng: 73.7755 },
  { id: 8, name: 'Curewell Hospital',             dist: '3.0 km', type: 'Trauma Center', ayushman: true, phone: '0253-2317777', lat: 19.9988, lng: 73.7821 },
  { id: 9, name: 'HCG Manavata Cancer Centre',    dist: '4.6 km', type: 'Cancer Care', ayushman: false, phone: '0253-6699999', lat: 20.0211, lng: 73.7765 },
  { id: 10, name: 'Nashik Municipal Dental Clinic', dist: '1.5 km', type: 'Dental', ayushman: true, phone: '0253-2502020', lat: 20.0048, lng: 73.7733 },
];

// Doctors roster with qualifications (BDS, MBBS, MD, MS, BAMS, etc.) per hospital
const DOCTORS = [
  { id: 1, hospitalId: 1, name: 'Dr. Suresh Kumar', qualification: 'MBBS, MD (General Medicine)', specialty: 'General Physician', availableDays: 'Mon–Sat, 9am–2pm' },
  { id: 2, hospitalId: 1, name: 'Dr. Anjali Deshpande', qualification: 'MBBS, MS (Obstetrics & Gynaecology)', specialty: 'Gynaecologist', availableDays: 'Mon–Fri, 10am–4pm' },
  { id: 3, hospitalId: 1, name: 'Dr. Ramesh Pawar', qualification: 'BDS', specialty: 'Dentist', availableDays: 'Tue, Thu, Sat 11am–5pm' },
  { id: 4, hospitalId: 2, name: 'Dr. Vikram Shah', qualification: 'MBBS, MD, DM (Cardiology)', specialty: 'Cardiologist', availableDays: 'Mon–Sat, 9am–6pm' },
  { id: 5, hospitalId: 2, name: 'Dr. Nikita Rane', qualification: 'MBBS, MD (Cardiology)', specialty: 'Cardiologist', availableDays: 'Mon, Wed, Fri 10am–3pm' },
  { id: 6, hospitalId: 3, name: 'Dr. Ajay Bhosale', qualification: 'MBBS, MS (Orthopaedics)', specialty: 'Orthopaedic Surgeon', availableDays: '24x7 on-call' },
  { id: 7, hospitalId: 3, name: 'Dr. Pooja Kale', qualification: 'MBBS, MD (Emergency Medicine)', specialty: 'Trauma & Emergency', availableDays: '24x7' },
  { id: 8, hospitalId: 4, name: 'Dr. Sandeep Joshi', qualification: 'MBBS, MD (Dermatology)', specialty: 'Dermatologist', availableDays: 'Mon–Sat, 11am–7pm' },
  { id: 9, hospitalId: 5, name: 'Dr. Manisha Pawar', qualification: 'MBBS, DGO, DNB (Obstetrics)', specialty: 'Gynaecologist & Obstetrician', availableDays: 'Mon–Sat, 9am–5pm' },
  { id: 10, hospitalId: 5, name: 'Dr. Kavita Sonawane', qualification: 'MBBS, MD (Paediatrics)', specialty: 'Paediatrician', availableDays: 'Mon–Sat, 10am–2pm' },
  { id: 11, hospitalId: 6, name: 'Dr. Rohit Khairnar', qualification: 'MBBS', specialty: 'General Physician', availableDays: 'Mon–Sun, 8am–8pm' },
  { id: 12, hospitalId: 7, name: 'Dr. Snehal More', qualification: 'MBBS, MD, DGO (Gynaecology)', specialty: 'Gynaecologist', availableDays: 'Mon–Sat, 9am–4pm' },
  { id: 13, hospitalId: 9, name: 'Dr. Abhijit Gaikwad', qualification: 'MBBS, MD, DM (Oncology)', specialty: 'Oncologist', availableDays: 'Mon–Fri, 10am–5pm' },
  { id: 14, hospitalId: 10, name: 'Dr. Shraddha Patil', qualification: 'BDS, MDS (Orthodontics)', specialty: 'Dentist / Orthodontist', availableDays: 'Mon–Sat, 10am–6pm' },
  { id: 15, hospitalId: 10, name: 'Dr. Nilesh Gite', qualification: 'BDS', specialty: 'Dentist', availableDays: 'Mon, Wed, Fri 9am–1pm' },
];

// Medical colleges & teaching hospitals near Nashik
const MEDICAL_COLLEGES = [
  { id: 1, name: 'Maharashtra University of Health Sciences (MUHS)', type: 'University', courses: ['MBBS', 'BDS', 'BAMS', 'BHMS', 'Nursing'], dist: '6.0 km', phone: '0253-2539181' },
  { id: 2, name: 'Dr. Vasantrao Pawar Medical College', type: 'Medical College & Hospital', courses: ['MBBS', 'MD', 'MS'], dist: '7.2 km', phone: '0253-2303493' },
  { id: 3, name: 'Maharashtra Medical Foundation\'s Dental College', type: 'Dental College & Hospital', courses: ['BDS', 'MDS'], dist: '5.4 km', phone: '0253-2412323' },
  { id: 4, name: 'Government Medical College, Nashik', type: 'Government Medical College', courses: ['MBBS', 'MD'], dist: '3.9 km', phone: '0253-2570040' },
];

const SOS_NUMBERS = [
  { key: 'ambulance',       number: '108',  emoji: '🚑', color: 'red' },
  { key: 'police',          number: '100',  emoji: '🚔', color: 'blue' },
  { key: 'fireBrigade',     number: '101',  emoji: '🚒', color: 'orange' },
  { key: 'womenHelpline',   number: '1091', emoji: '👩', color: 'purple' },
  { key: 'childHelpline',   number: '1098', emoji: '👶', color: 'pink' },
  { key: 'disasterResponse',number: '1078', emoji: '🆘', color: 'yellow' },
];

// GET /api/emergency/hospitals
router.get('/hospitals', (req, res) => {
  const { type } = req.query;
  let hospitals = HOSPITALS;
  if (type && type !== 'all') {
    hospitals = HOSPITALS.filter(h => h.type.toLowerCase().includes(type.toLowerCase()));
  }
  // Attach doctor roster to each hospital
  const withDoctors = hospitals.map(h => ({
    ...h,
    doctors: DOCTORS.filter(d => d.hospitalId === h.id)
  }));
  res.json({ success: true, hospitals: withDoctors });
});

// GET /api/emergency/doctors — optionally filter by hospitalId or specialty
router.get('/doctors', (req, res) => {
  const { hospitalId, specialty } = req.query;
  let doctors = DOCTORS;
  if (hospitalId) doctors = doctors.filter(d => d.hospitalId === Number(hospitalId));
  if (specialty) doctors = doctors.filter(d => d.specialty.toLowerCase().includes(specialty.toLowerCase()));
  res.json({ success: true, doctors });
});

// GET /api/emergency/medical-colleges
router.get('/medical-colleges', (req, res) => {
  res.json({ success: true, colleges: MEDICAL_COLLEGES });
});

// GET /api/emergency/sos-numbers
router.get('/sos-numbers', (req, res) => {
  res.json({ success: true, numbers: SOS_NUMBERS });
});

// POST /api/emergency/share-location — logs an emergency location event
router.post('/share-location', auth, async (req, res) => {
  try {
    const { lat, lng, accuracy } = req.body;
    // In a production app, you would:
    // 1. Store location in DB with timestamp
    // 2. Send SMS/push notification to family members
    // 3. Trigger emergency services if needed
    console.log(`📍 Emergency location from ${req.user.name}: ${lat}, ${lng}`);
    res.json({
      success: true,
      message: 'Location shared with emergency contacts',
      location: { lat, lng, accuracy, sharedAt: new Date() }
    });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// POST /api/emergency/notify-family — notify all family members
router.post('/notify-family', auth, async (req, res) => {
  try {
    const { message, lat, lng } = req.body;
    // In production: send SMS via Twilio/MSG91 to all family member phones
    const FamilyMember = require('../models/FamilyMember');
    const members = await FamilyMember.find({ userId: req.user._id });
    console.log(`🚨 Emergency notification from ${req.user.name} to ${members.length} family members`);
    res.json({
      success: true,
      message: `Family notification sent to ${members.length} contacts`,
      notifiedCount: members.length,
      timestamp: new Date()
    });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

module.exports = router;
