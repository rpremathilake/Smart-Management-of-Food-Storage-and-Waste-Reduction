const mongoose = require('mongoose');

const foodSchema = new mongoose.Schema({
  user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  name: { type: String, required: true, trim: true },
  category: { type: String, default: 'Other' },
  quantity: { type: Number, required: true, min: 0 },
  unit: { type: String, default: 'items' },
  expiryDate: { type: Date, required: true },
  location: { type: String, default: 'Pantry' },
  minimumStock: { type: Number, default: 1, min: 0 },
  price: { type: Number, default: 0, min: 0 }
}, { timestamps: true });

module.exports = mongoose.model('Food', foodSchema);
