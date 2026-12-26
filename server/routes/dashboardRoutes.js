const express = require('express');
const Food = require('../models/Food');
const Waste = require('../models/Waste');
const protect = require('../middleware/auth');

const router = express.Router();
router.use(protect);

router.get('/', async (req, res) => {
  try {
    const foods = await Food.find({ user: req.userId });
    const wasteRecords = await Waste.find({ user: req.userId });

    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const nextWeek = new Date(today);
    nextWeek.setDate(today.getDate() + 7);

    const expiringSoon = foods.filter(item => {
      const expiry = new Date(item.expiryDate);
      return expiry >= today && expiry <= nextWeek && item.quantity > 0;
    });
    const expired = foods.filter(item => new Date(item.expiryDate) < today && item.quantity > 0);
    const lowStock = foods.filter(item => item.quantity <= item.minimumStock);
    const totalWasteCost = wasteRecords.reduce((sum, item) => sum + item.estimatedCost, 0);

    res.json({
      totalItems: foods.length,
      expiringSoon: expiringSoon.length,
      expired: expired.length,
      lowStock: lowStock.length,
      totalWasteCost,
      recentExpiring: expiringSoon.slice(0, 5),
      recentWaste: wasteRecords.slice(0, 5)
    });
  } catch (error) {
    res.status(500).json({ message: 'Could not load dashboard' });
  }
});

module.exports = router;
