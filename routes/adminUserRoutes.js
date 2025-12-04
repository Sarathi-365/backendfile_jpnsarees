// routes/adminUserRoutes.js
import express from 'express';
import {
  getAllUsers,
  searchUsers,
  getUserStats
} from '../controllers/adminUserController.js';
import { isAdmin } from '../middleware/adminUserMiddleware.js';
import { protect } from '../middleware/authMiddleware.js'; // YOUR AUTH MIDDLEWARE

const router = express.Router();

// All routes here require authentication + admin role
// Pattern: protect (authenticate) -> isAdmin (authorize)

// @route   GET /api/adminusers/all
// @desc    Get all users
// @access  Private/Admin
router.get('/all', protect, isAdmin, getAllUsers);

// @route   GET /api/adminusers/search
// @desc    Search users by name or email
// @access  Private/Admin
router.get('/search', protect, isAdmin, searchUsers);

// @route   GET /api/adminusers/stats
// @desc    Get user statistics
// @access  Private/Admin
router.get('/stats', protect, isAdmin, getUserStats);

export default router;