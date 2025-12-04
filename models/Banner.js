// src/models/Banner.js
import mongoose from 'mongoose';

const bannerSchema = new mongoose.Schema(
  {
    imagePath: {
      type: String,
      required: [true, 'Image path is required'],
    },
    imageUrl: {
      type: String,
      required: [true, 'Image URL is required'],
    },
    originalName: {
      type: String,
      required: true,
    },
    order: {
      type: Number,
      default: 0,
    },
    isActive: {
      type: Boolean,
      default: true,
    },
  },
  {
    timestamps: true, // Adds createdAt and updatedAt
  }
);

// Index for faster queries
bannerSchema.index({ order: 1, isActive: 1 });

const Banner = mongoose.model('Banner', bannerSchema);

export default Banner;