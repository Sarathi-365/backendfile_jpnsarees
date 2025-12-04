// src/routes/bannerroutes.js
import express from 'express';
import {
  uploadBanners,
  getAllBanners,
  getBannerById,
  deleteBanner,
  deleteAllBanners,
  updateBannerOrder,
  toggleBannerStatus,
} from '../controllers/bannercontroller.js';
import {
  uploadBanners as uploadMiddleware,
  handleUploadError,
} from '../middleware/uploadmiddleware.js';
import { protect } from '../middleware/authMiddleware.js';
import { isAdmin } from '../middleware/adminUserMiddleware.js';

const router = express.Router();

// ========================================
// PUBLIC ROUTES (No Authentication)
// ========================================

// @route   GET /api/banners
// @desc    Get all active banners
// @access  Public
router.get('/', getAllBanners);

// @route   GET /api/banners/:id
// @desc    Get single banner by ID
// @access  Public
router.get('/:id', getBannerById);

// ========================================
// PROTECTED ROUTES (Admin Only)
// ========================================

// @route   POST /api/banners/upload
// @desc    Upload multiple banners
// @access  Private/Admin
router.post('/upload', protect, isAdmin, uploadMiddleware, handleUploadError, uploadBanners);

// @route   PUT /api/banners/:id/order
// @desc    Update banner display order
// @access  Private/Admin
router.put('/:id/order', protect, isAdmin, updateBannerOrder);

// @route   PUT /api/banners/:id/toggle
// @desc    Toggle banner active/inactive status
// @access  Private/Admin
router.put('/:id/toggle', protect, isAdmin, toggleBannerStatus);

// @route   DELETE /api/banners/all
// @desc    Delete all banners (IMPORTANT: This route must come before /:id)
// @access  Private/Admin
router.delete('/all', protect, isAdmin, deleteAllBanners);

// @route   DELETE /api/banners/:id
// @desc    Delete single banner
// @access  Private/Admin
router.delete('/:id', protect, isAdmin, deleteBanner);

export default router;