const express = require('express');
const router = express.Router();
const User = require('../models/User');
const BloodToken = require('../models/BloodToken');
const jwt = require('jsonwebtoken');

const auth = async (req, res, next) => {
  try {
    const token = req.headers.authorization?.split(' ')[1];
    if (!token) return res.status(401).json({ message: 'No token' });
    const decoded = jwt.verify(token, process.env.JWT_SECRET || 'secret');
    req.user = await User.findById(decoded.id).select('-password');
    next();
  } catch (err) {
    res.status(401).json({ message: 'Unauthorized' });
  }
};

// Get all donors
router.get('/', async (req, res) => {
  try {
    const donors = await User.find({ role: 'donor' }).select('-password');
    res.json(donors);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Find nearby donors by blood type & location
router.get('/nearby', async (req, res) => {
  try {
    const { lat, lng, bloodType, radius = 50 } = req.query;
    const query = { role: 'donor', isAvailable: true };
    if (bloodType && bloodType !== 'All') query.bloodType = bloodType;
    const donors = await User.find({
      ...query,
      location: {
        $near: {
          $geometry: { type: 'Point', coordinates: [parseFloat(lng), parseFloat(lat)] },
          $maxDistance: parseFloat(radius) * 1000
        }
      }
    }).select('-password').limit(50);
    res.json(donors);
  } catch (err) {
    // Fallback without geo if no coordinates
    const donors = await User.find({ role: 'donor', isAvailable: true }).select('-password');
    res.json(donors);
  }
});

// Update donor availability
router.patch('/:id/availability', auth, async (req, res) => {
  try {
    const { isAvailable } = req.body;
    const user = await User.findByIdAndUpdate(req.params.id, { isAvailable }, { new: true }).select('-password');
    res.json(user);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Record donation
router.post('/:id/donate', auth, async (req, res) => {
  try {
    const { hospital, bloodType, units } = req.body;
    const user = await User.findById(req.params.id);
    user.lastDonationDate = new Date();
    user.totalDonations += 1;
    user.tokens += 10;
    user.isAvailable = false; // 90 day cooldown
    await user.save();

    // Create blood token
    const bloodToken = new BloodToken({
      donor: user._id,
      hospital,
      bloodType: bloodType || user.bloodType,
      units,
      verifiedBy: hospital
    });
    await bloodToken.save();

    res.json({ user: { ...user.toObject(), password: undefined }, token: bloodToken });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Stats
router.get('/stats', async (req, res) => {
  try {
    const total = await User.countDocuments({ role: 'donor' });
    const available = await User.countDocuments({ role: 'donor', isAvailable: true });
    const byBloodType = await User.aggregate([
      { $match: { role: 'donor' } },
      { $group: { _id: '$bloodType', count: { $sum: 1 } } }
    ]);
    res.json({ total, available, byBloodType });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

module.exports = router;
