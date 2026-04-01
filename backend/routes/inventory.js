const express = require('express');
const router = express.Router();
const Inventory = require('../models/Inventory');

// Get all inventory
router.get('/', async (req, res) => {
  try {
    const inventory = await Inventory.find().sort({ bloodType: 1 });
    res.json(inventory);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Update inventory
router.post('/update', async (req, res) => {
  try {
    const { hospital, bloodType, units, hospitalId } = req.body;
    let inv = await Inventory.findOne({ hospital, bloodType });
    if (inv) {
      inv.units = units;
      inv.lastUpdated = new Date();
    } else {
      inv = new Inventory({ hospital, bloodType, units, hospitalId });
    }
    await inv.save();

    const io = req.app.get('io');
    io.emit('inventory_update', inv);
    res.json(inv);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Get low inventory alerts
router.get('/alerts', async (req, res) => {
  try {
    const alerts = await Inventory.find({ $expr: { $lte: ['$units', '$minThreshold'] } });
    res.json(alerts);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Summary by blood type across all hospitals
router.get('/summary', async (req, res) => {
  try {
    const summary = await Inventory.aggregate([
      { $group: { _id: '$bloodType', totalUnits: { $sum: '$units' }, hospitals: { $push: '$hospital' } } },
      { $sort: { _id: 1 } }
    ]);
    res.json(summary);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

module.exports = router;
