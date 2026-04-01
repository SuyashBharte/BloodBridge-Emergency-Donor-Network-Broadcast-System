const express = require('express');
const router = express.Router();
const BloodToken = require('../models/BloodToken');

// Get all tokens for a donor
router.get('/donor/:id', async (req, res) => {
  try {
    const tokens = await BloodToken.find({ donor: req.params.id }).sort({ createdAt: -1 });
    res.json(tokens);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Verify a token
router.get('/verify/:tokenId', async (req, res) => {
  try {
    const token = await BloodToken.findOne({ tokenId: req.params.tokenId }).populate('donor', 'name bloodType');
    if (!token) return res.status(404).json({ message: 'Token not found' });
    res.json({ valid: token.isValid, token });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Get all tokens (admin)
router.get('/', async (req, res) => {
  try {
    const tokens = await BloodToken.find().populate('donor', 'name bloodType').sort({ createdAt: -1 });
    res.json(tokens);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

module.exports = router;
