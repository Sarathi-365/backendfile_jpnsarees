import express from 'express';
import {
  uploadVideos,
  getAllExperiences,
  getExperienceById,
  updateExperienceTitle,
  deleteExperience,
  deleteAllExperiences,
  updateExperienceOrder,
  toggleExperienceStatus,
} from '../controllers/experiencecontroller.js';
import {
  uploadVideos as uploadMiddleware,
  handleUploadError,
} from '../middleware/uploadmiddleware.js';

const router = express.Router();

// @route   GET /api/experiences
// @desc    Get all active experience videos
// @access  Public
router.get('/', getAllExperiences);

// @route   GET /api/experiences/:id
// @desc    Get single experience video by ID
// @access  Public
router.get('/:id', getExperienceById);

// @route   POST /api/experiences/upload
// @desc    Upload multiple experience videos
// @access  Public (Add auth middleware for admin only later)
router.post('/upload', uploadMiddleware, handleUploadError, uploadVideos);

// @route   PUT /api/experiences/:id/title
// @desc    Update experience video title
// @access  Public (Add auth middleware for admin only later)
router.put('/:id/title', updateExperienceTitle);

// @route   PUT /api/experiences/:id/order
// @desc    Update experience video display order
// @access  Public (Add auth middleware for admin only later)
router.put('/:id/order', updateExperienceOrder);

// @route   PUT /api/experiences/:id/toggle
// @desc    Toggle experience video active/inactive status
// @access  Public (Add auth middleware for admin only later)
router.put('/:id/toggle', toggleExperienceStatus);

// @route   DELETE /api/experiences/all
// @desc    Delete all experience videos (IMPORTANT: This route must come before /:id)
// @access  Public (Add auth middleware for admin only later)
router.delete('/all', deleteAllExperiences);

// @route   DELETE /api/experiences/:id
// @desc    Delete single experience video
// @access  Public (Add auth middleware for admin only later)
router.delete('/:id', deleteExperience);

export default router;