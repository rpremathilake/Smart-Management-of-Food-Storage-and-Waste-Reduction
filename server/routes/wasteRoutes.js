const express = require('express');
const Waste = require('../models/Waste');
const protect = require('../middleware/auth');

const router = express.Router();
router.use(protect);

router.get('/', async (req, res) => {
  try {
    const records = await Waste.find({ user: req.userId }).sort({ wastedAt: -1 });
    res.json(records);
  } catch (error) {
    res.status(500).json({ message: 'Could not load waste records' });
  }
});

// Save a waste record and reduce matching inventory quantity when possible.
router.post('/', async (req, res) => {
  try {
    const { foodName, quantity, unit, reason, estimatedCost, foodId } = req.body;
    if (!foodName || !quantity || !reason) {
      return res.status(400).json({ message: 'Food, quantity and reason are required' });
    }

    const record = await Waste.create({
      user: req.userId, foodName, quantity, unit, reason, estimatedCost
    });

    // If the waste form was opened from an inventory item, reduce its stock.
    if (foodId) {
      const Food = require('../models/Food');
      const item = await Food.findOne({ _id: foodId, user: req.userId });
      if (item) {
        item.quantity = Math.max(0, item.quantity - Number(quantity));
        await item.save();
      }
    }

    res.status(201).json(record);
  } catch (error) {
    res.status(400).json({ message: 'Could not save waste record' });
  }
});

module.exports = router;
