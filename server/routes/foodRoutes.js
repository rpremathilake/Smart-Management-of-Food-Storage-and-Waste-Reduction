const express = require('express');
const Food = require('../models/Food');
const protect = require('../middleware/auth');

const router = express.Router();
router.use(protect);

// Return only the logged-in user's food.
router.get('/', async (req, res) => {
  try {
    const foods = await Food.find({ user: req.userId }).sort({ expiryDate: 1 });
    res.json(foods);
  } catch (error) {
    res.status(500).json({ message: 'Could not load food items' });
  }
});

// Add a food item.
router.post('/', async (req, res) => {
  try {
    const food = await Food.create({ ...req.body, user: req.userId });
    res.status(201).json(food);
  } catch (error) {
    res.status(400).json({ message: 'Please check the food details' });
  }
});

// Update a food item owned by this user.
router.put('/:id', async (req, res) => {
  try {
    const food = await Food.findOneAndUpdate(
      { _id: req.params.id, user: req.userId },
      req.body,
      { new: true, runValidators: true }
    );
    if (!food) return res.status(404).json({ message: 'Food item not found' });
    res.json(food);
  } catch (error) {
    res.status(400).json({ message: 'Could not update food item' });
  }
});

// Delete a food item owned by this user.
router.delete('/:id', async (req, res) => {
  try {
    const food = await Food.findOneAndDelete({ _id: req.params.id, user: req.userId });
    if (!food) return res.status(404).json({ message: 'Food item not found' });
    res.json({ message: 'Food item deleted' });
  } catch (error) {
    res.status(500).json({ message: 'Could not delete food item' });
  }
});

module.exports = router;
