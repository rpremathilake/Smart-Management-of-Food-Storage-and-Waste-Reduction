const mongoose = require('mongoose');

const wasteSchema = new mongoose.Schema({
  user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  foodName: { type: String, required: true },
  quantity: { type: Number, required: true, min: 0.01 },
  unit: { type: String, default: 'items' },
  reason: { type: String, required: true },
  estimatedCost: { type: Number, default: 0, min: 0 },
  wastedAt: { type: Date, default: Date.now }
}, { timestamps: true });

module.exports = mongoose.model('Waste', wasteSchema);
