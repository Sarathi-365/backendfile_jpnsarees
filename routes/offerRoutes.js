// routes/offerRoutes.js
import express from 'express';
import {
  getAllOffers,
  getOfferById,
  createOffer,
  updateOffer,
  deleteOffer,
  toggleOfferStatus,
  getActiveOffers,
  getFeaturedOffers,
  getNewArrivalOffers,
  getOffersByCategory,
  toggleOfferFeatured,
  toggleOfferNewArrival
} from '../controllers/offerController.js';
import { protect, authorize } from '../middleware/authMiddleware.js';
import { uploadOfferImage, handleUploadError } from '../middleware/uploadmiddleware.js';

const router = express.Router();

// Public routes
router.get('/active', getActiveOffers); // Get active offers for public
router.get('/featured', getFeaturedOffers); // Get featured offers
router.get('/new-arrivals', getNewArrivalOffers); // Get new arrival offers
router.get('/category/:category', getOffersByCategory); // Get offers by category
router.get('/', getAllOffers); // Get all offers (with optional filters)
router.get('/:id', getOfferById); // Get single offer by ID

// Admin protected routes
router.post(
  '/',
  protect,
  authorize('admin'),
  uploadOfferImage,
  handleUploadError,
  createOffer
);

router.put(
  '/:id',
  protect,
  authorize('admin'),
  uploadOfferImage,
  handleUploadError,
  updateOffer
);

router.delete(
  '/:id',
  protect,
  authorize('admin'),
  deleteOffer
);

router.patch(
  '/:id/toggle',
  protect,
  authorize('admin'),
  toggleOfferStatus
);

router.patch(
  '/:id/featured',
  protect,
  authorize('admin'),
  toggleOfferFeatured
);

router.patch(
  '/:id/new-arrival',
  protect,
  authorize('admin'),
  toggleOfferNewArrival
);

export default router;