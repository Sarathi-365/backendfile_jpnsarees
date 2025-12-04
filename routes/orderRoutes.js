// routes/orderRoutes.js
import express from 'express';
import {
  getAllOrders,
  getUserOrders, // ✅ ADD THIS IMPORT
  getOrderById,
  createOrder,
  updateOrderStatus,
  uploadOrderReceipt,
  updateOrder,
  deleteOrder,
  getOrderStats
} from '../controllers/orderController.js';
import { uploadReceiptFile } from '../middleware/uploadmiddleware.js';

const router = express.Router();

// ============================================
// PUBLIC ROUTES (Customer can access)
// ============================================

// @route   POST /api/orders
// @desc    Create new order (from checkout page)
// @access  Public
router.post('/', createOrder);

// ✅ NEW ROUTE - Get user's own orders
// @route   GET /api/orders/user/:userId
// @desc    Get orders for specific user
// @access  Public (User sees their own orders)
// IMPORTANT: This MUST come before /:id route
router.get('/user/:userId', getUserOrders);

// ============================================
// ADMIN ROUTES
// ============================================

// @route   GET /api/orders/stats
// @desc    Get order statistics
// @access  Admin
// NOTE: This MUST come before /:id route to avoid conflict
router.get('/stats', getOrderStats);

// @route   GET /api/orders
// @desc    Get all orders
// @access  Admin
router.get('/', getAllOrders);

// @route   GET /api/orders/:id
// @desc    Get single order by ID
// @access  Admin
router.get('/:id', getOrderById);

// @route   PATCH /api/orders/:id/status
// @desc    Update order status
// @access  Admin
router.patch('/:id/status', updateOrderStatus);

// @route   PATCH /api/orders/:id/receipt
// @desc    Upload order receipt/invoice
// @access  Admin
router.patch('/:id/receipt', uploadReceiptFile, uploadOrderReceipt);

// @route   PUT /api/orders/:id
// @desc    Update order (tracking number, notes)
// @access  Admin
router.put('/:id', updateOrder);

// @route   DELETE /api/orders/:id
// @desc    Delete order
// @access  Admin
router.delete('/:id', deleteOrder);

export default router;