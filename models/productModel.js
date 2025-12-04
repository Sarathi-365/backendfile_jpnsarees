// src/models/ProductModel.js
import mongoose from 'mongoose';

const productSchema = new mongoose.Schema({
  name: {
    type: String,
    required: [true, 'Please add a product name'],
    trim: true,
    maxlength: [100, 'Name cannot exceed 100 characters']
  },
  category: {
    type: String,
    required: [true, 'Please select a category'],
    enum: [
      'Kadhi Cotton', 'Kalamkari Cotton', 'Nizam Border',
      'Wedding Silk', 'Soft Silk', 'Designer Silk',
      'Mangalgiri Kalamkari', 'Chettinad Cotton',
      'Pochampally Cotton', 'Silk Saree'
    ]
  },
  price: {
    type: Number,
    required: [true, 'Please add a price'],
    min: [0, 'Price must be a positive number'],
    set: val => Math.round(val)
  },
  originalPrice: {
    type: Number,
    required: [true, 'Please add original price'],
    min: [0, 'Original price cannot be negative'],
    set: val => Math.round(val)
  },
  hasOffer: {
    type: Boolean,
    default: false
  },
  offerPercentage: {
    type: Number,
    default: 0,
    min: [0, 'Offer percentage cannot be negative'],
    max: [100, 'Offer percentage cannot exceed 100']
  },
  description: {
    type: String,
    required: [true, 'Please add a description'],
    maxlength: [1000, 'Description cannot exceed 1000 characters']
  },
  image: {
    type: String,
    required: [true, 'Please add an image']
  },
  subcategory: {
    type: String,
    default: ''
  },
  stock: {
    type: Number,
    required: [true, 'Please add stock quantity'],
    min: [0, 'Stock cannot be negative'],
    default: 10
  },
  inStock: {
    type: Boolean,
    default: true
  },
  featured: {
    type: Boolean,
    default: false
  },
  bestseller: {
    type: Boolean,
    default: false
  },
  isNewArrival: {
    type: Boolean,
    default: false
  },
  tags: [String],
  specifications: {
    type: Map,
    of: String
  },
  ratingEnabled: {
    type: Boolean,
    default: false
  },
  rating: {
    type: Number,
    default: 0,
    min: [0, 'Rating cannot be negative'],
    max: [5, 'Rating cannot exceed 5']
  },
  reviews: {
    type: Number,
    default: 0
  },
  createdBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  }
}, {
  timestamps: true,
  toJSON: { virtuals: true },
  toObject: { virtuals: true }
});

// Virtual for product's URL
productSchema.virtual('imageUrl').get(function() {
  return this.image || '/uploads/default-product.jpg';
});

// Virtual for stock status
productSchema.virtual('stockStatus').get(function() {
  if (this.stock > 10) return 'In Stock';
  if (this.stock > 0) return `Only ${this.stock} left`;
  return 'Out of Stock';
});

// Virtual for discount amount
productSchema.virtual('discountAmount').get(function() {
  if (this.hasOffer && this.originalPrice) {
    return Math.round(this.originalPrice * (this.offerPercentage / 100));
  }
  return 0;
});

// Virtual for final price after discount
productSchema.virtual('finalPrice').get(function() {
  if (this.hasOffer) {
    return this.price;
  }
  return this.originalPrice;
});

// Method to update stock status
productSchema.methods.updateStock = function(quantity) {
  this.stock = Math.max(0, this.stock - quantity);
  this.inStock = this.stock > 0;
  return this.save();
};

// Method to check if product is on sale
productSchema.methods.isOnSale = function() {
  return this.hasOffer && this.offerPercentage > 0;
};

// Pre-save hook to update inStock status based on stock quantity
productSchema.pre('save', function(next) {
  this.inStock = this.stock > 0;
  next();
});

// Indexes for faster queries
productSchema.index({ category: 1 });
productSchema.index({ subcategory: 1 });
productSchema.index({ featured: 1 });
productSchema.index({ bestseller: 1 });
productSchema.index({ isNewArrival: 1 });
productSchema.index({ createdAt: -1 });
productSchema.index({ createdBy: 1 });
productSchema.index({ price: 1 });
productSchema.index({ 'tags': 1 });
productSchema.index({ name: 'text', description: 'text' });

export default mongoose.models.Product || mongoose.model('Product', productSchema);