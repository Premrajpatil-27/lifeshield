const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

const userSchema = new mongoose.Schema({
  name:     { type: String, required: true, trim: true },
  phone:    { type: String, required: true, unique: true, trim: true },
  email:    { type: String, trim: true, lowercase: true },
  password: { type: String, required: true },
  bloodGroup: { type: String, enum: ['A+','A-','B+','B-','O+','O-','AB+','AB-',''] , default: '' },
  address:  { type: String, default: '' },
  city:     { type: String, default: 'Nashik' },
  pincode:  { type: String, default: '' },
  readinessScore: { type: Number, default: 0 },
  language: { type: String, enum: ['en','hi','mr'], default: 'en' },
  isDonor:  { type: Boolean, default: false },
  lastDonation: { type: Date },
  isAdmin:  { type: Boolean, default: false }, // Nashik Mahanagar Palika (NMC) admin panel access
  createdAt: { type: Date, default: Date.now }
});

// Hash password before save
userSchema.pre('save', async function(next) {
  if (!this.isModified('password')) return next();
  this.password = await bcrypt.hash(this.password, 12);
  next();
});

userSchema.methods.comparePassword = async function(candidatePassword) {
  return bcrypt.compare(candidatePassword, this.password);
};

module.exports = mongoose.model('User', userSchema);
