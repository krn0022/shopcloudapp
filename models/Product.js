const mongoose = require('mongoose');

const productSchema = new mongoose.Schema({
  name:        { type: String, required: [true, 'Name is required'], trim: true },
  category:    { type: String, default: 'General', trim: true },
  price:       { type: Number, required: [true, 'Price is required'], min: 0 },
  quantity:    { type: Number, required: [true, 'Quantity is required'], min: 0 },
  imageUrl:    { type: String, default: '' },
  description: { type: String, default: '' },
}, { timestamps: true });

module.exports = mongoose.model('Product', productSchema);
