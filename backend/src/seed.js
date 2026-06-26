/**
 * Seed script — populates the DB with sample data for development.
 * Run: node src/seed.js
 */
require('dotenv').config();
const mongoose = require('mongoose');
const User = require('./models/User');
const FamilyMember = require('./models/FamilyMember');
const { CommunityEvent, BloodDonor } = require('./models/Community');
const Notice = require('./models/Notice');

const MONGODB_URI = process.env.MONGODB_URI || 'mongodb://localhost:27017/lifeshield';

async function seed() {
  await mongoose.connect(MONGODB_URI);
  console.log('Connected to MongoDB');

  // Clear existing data
  await Promise.all([User.deleteMany(), FamilyMember.deleteMany(), CommunityEvent.deleteMany(), BloodDonor.deleteMany(), Notice.deleteMany()]);
  console.log('Cleared existing data');

  // Create demo user
  const user = await User.create({
    name: 'Rajesh Patil',
    phone: '9876543210',
    email: 'rajesh@example.com',
    password: 'password123',
    bloodGroup: 'B+',
    city: 'Nashik',
    address: 'Panchvati, Nashik'
  });
  console.log('Created demo user: phone=9876543210, password=password123');

  // Create demo admin user (Nashik Mahanagar Palika admin panel)
  const admin = await User.create({
    name: 'NMC Admin',
    phone: '9999999999',
    email: 'admin@nmc.gov.in',
    password: 'admin123',
    city: 'Nashik',
    isAdmin: true
  });
  console.log('Created demo admin: phone=9999999999, password=admin123');

  // Family members
  await FamilyMember.insertMany([
    { userId: user._id, name: 'Rajesh Patil',  relation: 'Self',   age: 45, blood: 'B+', phone: '+91-9876543210', conditions: ['Diabetes', 'Hypertension'], medications: ['Metformin 500mg', 'Amlodipine 5mg'], allergies: 'Penicillin', emoji: '👨' },
    { userId: user._id, name: 'Sunita Patil',  relation: 'Spouse', age: 42, blood: 'O+', phone: '+91-9876543211', conditions: ['Asthma'], medications: ['Salbutamol Inhaler'], allergies: 'None', emoji: '👩' },
    { userId: user._id, name: 'Aarav Patil',   relation: 'Son',    age: 16, blood: 'B+', phone: '+91-9876543212', conditions: [], medications: [], allergies: 'Dust', emoji: '👦' },
  ]);
  console.log('Created family members');

  // Community events
  await CommunityEvent.insertMany([
    { title: 'Blood Donation Camp', date: new Date('2026-07-15'), location: 'Sarkar Wada, Nashik', org: 'Red Cross', emoji: '🩸' },
    { title: 'Free Health Checkup', date: new Date('2026-07-20'), location: 'Panchvati, Nashik', org: 'Rotary Club', emoji: '❤️' },
    { title: 'Tree Plantation Drive', date: new Date('2026-07-22'), location: 'Gangapur Road', org: 'Green Nashik', emoji: '🌱', attendees: [user._id] },
    { title: 'Road Safety Awareness', date: new Date('2026-08-01'), location: 'College Road', org: 'Traffic Dept.', emoji: '🛣️' },
  ]);
  console.log('Created community events');

  // Sample blood donors
  await BloodDonor.insertMany([
    { userId: user._id, name: 'Rahul Deshmukh', blood: 'O+', city: 'Nashik', area: 'Panchvati', available: true },
    { userId: user._id, name: 'Priya Joshi',    blood: 'A+', city: 'Nashik', area: 'Cidco',     available: true },
    { userId: user._id, name: 'Sneha Bagul',    blood: 'AB+', city: 'Nashik', area: 'Gangapur', available: true },
    { userId: user._id, name: 'Vijay Shinde',   blood: 'O-', city: 'Nashik', area: 'Satpur',   available: true },
  ]);
  console.log('Created blood donors');

  // Sample Nashik Mahanagar Palika notices
  await Notice.insertMany([
    { type: 'water', title: 'Water Supply Off — Maintenance Work', description: 'Water supply will remain off from 10am to 6pm due to pipeline repair work.', area: 'Panchvati', ward: 'Ward 12', startDate: new Date(), endDate: new Date(Date.now() + 8 * 60 * 60 * 1000), severity: 'high', postedBy: admin._id },
    { type: 'road', title: 'Road Construction — College Road', description: 'College Road will be partially closed for resurfacing work. Expect traffic delays.', area: 'College Road', ward: 'Ward 7', startDate: new Date(), endDate: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000), severity: 'medium', postedBy: admin._id },
    { type: 'general', title: 'Property Tax Payment Deadline Extended', description: 'Last date for property tax payment without penalty extended to end of next month.', area: 'All Zones', startDate: new Date(), severity: 'low', postedBy: admin._id },
    { type: 'water', title: 'Scheduled Water Day Off', description: 'No water supply on this day as part of routine reservoir cleaning rotation.', area: 'Cidco', ward: 'Ward 18', startDate: new Date(Date.now() + 24 * 60 * 60 * 1000), severity: 'medium', postedBy: admin._id },
    { type: 'health', title: 'Free Dengue & Malaria Checkup Camp', description: 'Free fever checkup and blood tests at the municipal health center.', area: 'Satpur', startDate: new Date(), endDate: new Date(Date.now() + 3 * 24 * 60 * 60 * 1000), severity: 'low', postedBy: admin._id },
  ]);
  console.log('Created sample municipal notices');

  console.log('\n✅ Seed complete!\n');
  process.exit(0);
}

seed().catch(err => { console.error('Seed failed:', err); process.exit(1); });
