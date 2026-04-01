const express = require('express');
const router = express.Router();
const Broadcast = require('../models/Broadcast');
const User = require('../models/User');

// Get all broadcasts
router.get('/', async (req, res) => {
  try {
    const broadcasts = await Broadcast.find().sort({ createdAt: -1 }).limit(50);
    res.json(broadcasts);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Send broadcast
router.post('/send', async (req, res) => {
  try {
    const { title, message, bloodType, urgency, hospital, lat, lng, radius, channel } = req.body;

    // Find matching donors
    const query = { role: 'donor', isAvailable: true };
    if (bloodType && bloodType !== 'All') query.bloodType = bloodType;

    let targetDonors = [];
    if (lat && lng) {
      try {
        targetDonors = await User.find({
          ...query,
          location: {
            $near: {
              $geometry: { type: 'Point', coordinates: [parseFloat(lng), parseFloat(lat)] },
              $maxDistance: parseFloat(radius || 50) * 1000
            }
          }
        }).limit(100);
      } catch {
        targetDonors = await User.find(query).limit(100);
      }
    } else {
      targetDonors = await User.find(query).limit(100);
    }

    const broadcast = new Broadcast({
      title, message, bloodType, urgency, hospital,
      location: lat && lng ? { type: 'Point', coordinates: [parseFloat(lng), parseFloat(lat)] } : undefined,
      radius, channel: channel || 'all',
      targetDonors: targetDonors.map(d => d._id),
      status: 'sent'
    });
    await broadcast.save();

    // Emit socket event for real-time notification
    const io = req.app.get('io');
    io.emit('emergency_broadcast', {
      broadcast,
      donorCount: targetDonors.length,
      timestamp: new Date()
    });

    res.json({ broadcast, donorCount: targetDonors.length, message: `Broadcast sent to ${targetDonors.length} donors` });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

module.exports = router;
