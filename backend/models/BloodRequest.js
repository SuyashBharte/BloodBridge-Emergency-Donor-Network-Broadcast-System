const mongoose = require('mongoose');

const bloodRequestSchema = new mongoose.Schema({
  hospital: { type: String, required: true },
  patientName: { type: String, required: true },
  bloodType: { type: String, required: true, enum: ['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-'] },
  units: { type: Number, required: true, default: 1 },
  urgency: { type: String, enum: ['low', 'medium', 'high', 'critical'], default: 'high' },
  location: {
    type: { type: String, enum: ['Point'], default: 'Point' },
    coordinates: { type: [Number], default: [0, 0] }
  },
  address: { type: String },
  contactPhone: { type: String },
  status: { type: String, enum: ['pending', 'fulfilled', 'cancelled'], default: 'pending' },
  matchedDonors: [{ type: mongoose.Schema.Types.ObjectId, ref: 'User' }],
  respondedDonors: [{ type: mongoose.Schema.Types.ObjectId, ref: 'User' }],
  notes: { type: String },
  requiredBy: { type: Date },
  createdBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
}, { timestamps: true });

bloodRequestSchema.index({ location: '2dsphere' });

module.exports = mongoose.model('BloodRequest', bloodRequestSchema);
