const mongoose = require('mongoose');

const inventorySchema = new mongoose.Schema({
  hospital: { type: String, required: true },
  hospitalId: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  bloodType: { type: String, required: true, enum: ['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-'] },
  units: { type: Number, required: true, default: 0 },
  minThreshold: { type: Number, default: 5 },
  lastUpdated: { type: Date, default: Date.now },
  expiryAlerts: [{ unit: Number, expiryDate: Date }]
}, { timestamps: true });

module.exports = mongoose.model('Inventory', inventorySchema);
