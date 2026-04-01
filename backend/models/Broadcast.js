const mongoose = require('mongoose');

const broadcastSchema = new mongoose.Schema({
  title: { type: String, required: true },
  message: { type: String, required: true },
  bloodType: { type: String, enum: ['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-', 'All'] },
  urgency: { type: String, enum: ['low', 'medium', 'high', 'critical'], default: 'high' },
  hospital: { type: String },
  location: {
    type: { type: String, enum: ['Point'], default: 'Point' },
    coordinates: { type: [Number], default: [0, 0] }
  },
  radius: { type: Number, default: 50 }, // km
  targetDonors: [{ type: mongoose.Schema.Types.ObjectId, ref: 'User' }],
  sentBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  status: { type: String, enum: ['draft', 'sent', 'cancelled'], default: 'sent' },
  channel: { type: String, enum: ['sms', 'email', 'push', 'all'], default: 'all' },
  sentAt: { type: Date, default: Date.now }
}, { timestamps: true });

module.exports = mongoose.model('Broadcast', broadcastSchema);
