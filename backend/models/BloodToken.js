const mongoose = require('mongoose');

const tokenSchema = new mongoose.Schema({
  donor: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  tokenId: { type: String, unique: true },
  donationDate: { type: Date, default: Date.now },
  hospital: { type: String },
  bloodType: { type: String },
  units: { type: Number, default: 1 },
  certificate: { type: String },
  verifiedBy: { type: String },
  isValid: { type: Boolean, default: true }
}, { timestamps: true });

tokenSchema.pre('save', function(next) {
  if (!this.tokenId) {
    this.tokenId = 'BT-' + Date.now() + '-' + Math.random().toString(36).substr(2, 9).toUpperCase();
  }
  next();
});

module.exports = mongoose.model('BloodToken', tokenSchema);
