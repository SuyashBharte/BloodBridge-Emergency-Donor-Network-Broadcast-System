const express = require('express');
const router = express.Router();
const BloodRequest = require('../models/BloodRequest');
const User = require('../models/User');

// Get all requests
router.get('/', async (req, res) => {
  try {
    const { status, bloodType } = req.query;
    const query = {};
    if (status) query.status = status;
    if (bloodType) query.bloodType = bloodType;
    const requests = await BloodRequest.find(query).sort({ createdAt: -1 });
    res.json(requests);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Create request
router.post('/', async (req, res) => {
  try {
    const request = new BloodRequest(req.body);
    await request.save();

    // Auto-find matching donors
    const matchQuery = { role: 'donor', isAvailable: true, bloodType: req.body.bloodType };
    let matchedDonors = [];
    if (req.body.lat && req.body.lng) {
      matchedDonors = await User.find({
        ...matchQuery,
        location: {
          $near: {
            $geometry: { type: 'Point', coordinates: [req.body.lng, req.body.lat] },
            $maxDistance: 50000
          }
        }
      }).limit(20);
    } else {
      matchedDonors = await User.find(matchQuery).limit(20);
    }

    request.matchedDonors = matchedDonors.map(d => d._id);
    await request.save();

    // Emit socket event
    const io = req.app.get('io');
    io.emit('new_request', { request, matchedCount: matchedDonors.length });

    res.status(201).json({ request, matchedDonors });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Update request status
router.patch('/:id', async (req, res) => {
  try {
    const request = await BloodRequest.findByIdAndUpdate(req.params.id, req.body, { new: true });
    res.json(request);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Respond to request
router.post('/:id/respond', async (req, res) => {
  try {
    const { donorId } = req.body;
    const request = await BloodRequest.findById(req.params.id);
    if (!request.respondedDonors.includes(donorId)) {
      request.respondedDonors.push(donorId);
      await request.save();
    }
    res.json(request);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Stats
router.get('/stats', async (req, res) => {
  try {
    const total = await BloodRequest.countDocuments();
    const pending = await BloodRequest.countDocuments({ status: 'pending' });
    const fulfilled = await BloodRequest.countDocuments({ status: 'fulfilled' });
    const byBloodType = await BloodRequest.aggregate([
      { $group: { _id: '$bloodType', count: { $sum: 1 } } }
    ]);
    res.json({ total, pending, fulfilled, byBloodType });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

module.exports = router;
