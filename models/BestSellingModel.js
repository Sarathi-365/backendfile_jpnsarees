// models/BestSellingModel.js
import mongoose from 'mongoose';

const bestSellingSchema = new mongoose.Schema({
  name: {
    type: String,
    required: [true, 'Product name is required'],
    trim: true
  },
  price: {
    type: Number,
    required: [true, 'Product price is required'],
    min: [0, 'Price cannot be negative']
  },
  oldPrice: {
    type: Number,
    min: [0, 'Old price cannot be negative']
  },
  discount: {
    type: Number,
    min: [0, 'Discount cannot be negative'],
    max: [100, 'Discount cannot exceed 100%']
  },
  image: {
    type: String,
    required: [true, 'Product image is required']
  },
  category: {
    type: String,
    required: [true, 'Product category is required'],
    enum: [
      "Kadhi cotton",
      "Kalamkari cotton",
      "Nizam border cotton",
      "Wedding Silk Saree",
      "Soft silk saree",
      "Designer silk saree",
      "Mangalgiri kalamkari",
      "Chettinad cotton",
      "Pochampally cotton",
      "Silk saree"
    ]
  },
  rating: {
    type: Number,
    min: [0, 'Rating cannot be less than 0'],
    max: [5, 'Rating cannot exceed 5'],
    default: 4.5
  },
  reviews: {
    type: Number,
    min: [0, 'Reviews count cannot be negative'],
    default: 100
  },
  badge: {
    type: String,
    default: "NEW",
    enum: ["BESTSELLER", "TOP RATED", "TRENDING", "NEW", "LIMITED", "SALE"]
  },
  tagline: {
    type: String,
    default: "Premium Quality"
  },
  soldOut: {
    type: Boolean,
    default: false
  }
}, {
  timestamps: true
});

const BestSelling = mongoose.model('BestSelling', bestSellingSchema);

export default BestSelling;