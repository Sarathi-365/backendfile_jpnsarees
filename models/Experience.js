import mongoose from 'mongoose';

const experienceSchema = new mongoose.Schema(
  {
    videoPath: {
      type: String,
      required: [true, 'Video path is required'],
    },
    videoUrl: {
      type: String,
      required: [true, 'Video URL is required'],
    },
    title: {
      type: String,
      required: [true, 'Title is required'],
      default: 'Experience Video',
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
    size: {
      type: Number,
      required: true,
    },
  },
  {
    timestamps: true,
  }
);

// Index for faster queries
experienceSchema.index({ order: 1, isActive: 1 });

const Experience = mongoose.model('Experience', experienceSchema);

export default Experience;