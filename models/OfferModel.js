// models/OfferModel.js
import mongoose from 'mongoose';

const offerSchema = new mongoose.Schema({
  category: {
    type: String,
    required: [true, 'Please add a category'],
    trim: true,
    maxlength: [50, 'Category cannot be more than 50 characters']
  },
  productName: {  // ✅ ADD THIS FIELD
    type: String,
    required: [true, 'Please add a product name'],
    trim: true,
    maxlength: [100, 'Product name cannot be more than 100 characters']
  },
  title: {
    type: String,
    required: [true, 'Please add an offer title'],
    trim: true,
    maxlength: [100, 'Title cannot be more than 100 characters']
  },
  description: {
    type: String,
    required: [true, 'Please add an offer description'],
    trim: true,
    maxlength: [500, 'Description cannot be more than 500 characters']
  },
  originalPrice: {
    type: Number,
    required: [true, 'Please add an original price'],
    min: [0, 'Price must be a positive number']
  },
  hasOffer: {
    type: Boolean,
    default: false
  },
  offerPercentage: {
    type: Number,
    min: [0, 'Offer percentage must be a positive number'],
    max: [100, 'Offer percentage cannot exceed 100']
  },
  ratingEnabled: {
    type: Boolean,
    default: false
  },
  rating: {
    type: Number,
    min: [1, 'Rating must be at least 1'],
    max: [5, 'Rating cannot exceed 5'],
    default: 4
  },
  isNewArrival: {
    type: Boolean,
    default: false
  },
  validUntil: {
    type: Date,
    required: [true, 'Please add a valid until date']
  },
  image: {
    type: String,
    required: [true, 'Please add an offer image']
  },
  featured: {
    type: Boolean,
    default: false
  },
  isActive: {
    type: Boolean,
    default: true
  },
  createdBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  createdAt: {
    type: Date,
    default: Date.now
  },
  updatedAt: {
    type: Date,
    default: Date.now
  }
}, {
  timestamps: true
});

// Update the updatedAt field before saving
offerSchema.pre('save', function(next) {
  this.updatedAt = Date.now();
  next();
});

// Create indexes for better query performance
offerSchema.index({ isActive: 1, featured: 1 });
offerSchema.index({ validUntil: 1 });
offerSchema.index({ createdAt: -1 });
offerSchema.index({ category: 1 });
offerSchema.index({ isNewArrival: 1 });

const Offer = mongoose.model('Offer', offerSchema);

export default Offer;