// routes/BestSellingRoutes.js
import express from 'express';
import {
  getBestSellingProducts,
  getBestSellingProductById,
  createBestSellingProduct,
  updateBestSellingProduct,
  deleteBestSellingProduct,
  toggleSoldOutStatus
} from '../controllers/BestSellingController.js';
import { uploadBestSellingImage, handleUploadError } from '../middleware/uploadmiddleware.js';

const router = express.Router();

// Public routes
router.get('/', getBestSellingProducts);
router.get('/:id', getBestSellingProductById);

// Admin routes (with file upload middleware and error handling)
router.post('/', uploadBestSellingImage, handleUploadError, createBestSellingProduct);
router.put('/:id', uploadBestSellingImage, handleUploadError, updateBestSellingProduct);
router.delete('/:id', deleteBestSellingProduct);
router.patch('/:id/soldout', toggleSoldOutStatus);

// Test route for debugging
router.post('/test', (req, res) => {
  res.json({
    success: true,
    message: 'Test route working',
    timestamp: new Date().toISOString()
  });
});

export default router;