// src/routes/productRoutes.js
import express from 'express';
import {
  createProduct,
  getAllProducts,
  getProductById,
  getProductsByCategory,
  getNewArrivals,
  updateProduct,
  deleteProduct,
  getProductStats
} from '../controllers/productController.js';
import { protect, authorize } from '../middleware/authMiddleware.js';
import { uploadProductImage, handleUploadError } from '../middleware/uploadmiddleware.js';

const router = express.Router();

// ===== PUBLIC ROUTES (No authentication required) =====

// Get all products (with optional filters)
router.get('/', getAllProducts);

// Get products by category
router.get('/category/:category', getProductsByCategory);

// Get new arrivals only
router.get('/new-arrivals', getNewArrivals);

// Get single product by ID
router.get('/:id', getProductById);

// ===== PROTECTED ROUTES (Admin only) =====

// Create product
router.post('/', 
  protect, 
  authorize('admin'), 
  uploadProductImage,
  handleUploadError,
  createProduct
);

// Update product
router.put('/:id', 
  protect, 
  authorize('admin'), 
  uploadProductImage,
  handleUploadError,
  updateProduct
);

// Delete product
router.delete('/:id', 
  protect, 
  authorize('admin'), 
  deleteProduct
);

// Get product statistics
router.get('/stats/admin', 
  protect, 
  authorize('admin'), 
  getProductStats
);

export default router;