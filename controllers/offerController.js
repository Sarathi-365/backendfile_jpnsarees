import Offer from '../models/OfferModel.js';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);



// @desc    Get all offers (with optional filters)
// @route   GET /api/offers
// @access  Public
export const getAllOffers = async (req, res) => {
  try {
    const { isActive, featured, category, isNewArrival } = req.query;

    let query = {};

    // Filter by active status if provided
    if (isActive !== undefined) {
      query.isActive = isActive === 'true';
    }

    // Filter by featured if provided
    if (featured !== undefined) {
      query.featured = featured === 'true';
    }

    // Filter by category if provided
    if (category) {
      query.category = category;
    }

    // Filter by new arrival if provided
    if (isNewArrival !== undefined) {
      query.isNewArrival = isNewArrival === 'true';
    }

    const offers = await Offer.find(query)
      .populate('createdBy', 'name email')
      .sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      count: offers.length,
      data: offers
    });
  } catch (error) {
    console.error('Get all offers error:', error);
    res.status(500).json({
      success: false,
      message: 'Error fetching offers',
      error: error.message
    });
  }
};

// @desc    Get featured offers
// @route   GET /api/offers/featured
// @access  Public
export const getFeaturedOffers = async (req, res) => {
  try {
    const offers = await Offer.find({
      isActive: true,
      featured: true,
      validUntil: { $gte: new Date() }
    })
      .populate('createdBy', 'name email')
      .sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      count: offers.length,
      data: offers
    });
  } catch (error) {
    console.error('Get featured offers error:', error);
    res.status(500).json({
      success: false,
      message: 'Error fetching featured offers',
      error: error.message
    });
  }
};

// @desc    Get new arrival offers
// @route   GET /api/offers/new-arrivals
// @access  Public
export const getNewArrivalOffers = async (req, res) => {
  try {
    const offers = await Offer.find({
      isActive: true,
      isNewArrival: true,
      validUntil: { $gte: new Date() }
    })
      .populate('createdBy', 'name email')
      .sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      count: offers.length,
      data: offers
    });
  } catch (error) {
    console.error('Get new arrival offers error:', error);
    res.status(500).json({
      success: false,
      message: 'Error fetching new arrival offers',
      error: error.message
    });
  }
};

// @desc    Get offers by category
// @route   GET /api/offers/category/:category
// @access  Public
export const getOffersByCategory = async (req, res) => {
  try {
    const { category } = req.params;

    const offers = await Offer.find({
      category,
      isActive: true,
      validUntil: { $gte: new Date() }
    })
      .populate('createdBy', 'name email')
      .sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      count: offers.length,
      data: offers
    });
  } catch (error) {
    console.error('Get offers by category error:', error);
    res.status(500).json({
      success: false,
      message: 'Error fetching offers by category',
      error: error.message
    });
  }
};

// @desc    Get single offer by ID
// @route   GET /api/offers/:id
// @access  Public
export const getOfferById = async (req, res) => {
  try {
    const offer = await Offer.findById(req.params.id)
      .populate('createdBy', 'name email');

    if (!offer) {
      return res.status(404).json({
        success: false,
        message: 'Offer not found'
      });
    }

    res.status(200).json({
      success: true,
      data: offer
    });
  } catch (error) {
    console.error('Get offer by ID error:', error);
    res.status(500).json({
      success: false,
      message: 'Error fetching offer',
      error: error.message
    });
  }
};

// @desc    Create new offer
// @route   POST /api/offers
// @access  Private/Admin
export const createOffer = async (req, res) => {
  try {
    const {
      category,
      productName,  // ✅ ADD THIS
      title,
      description,
      originalPrice,
      hasOffer,
      offerPercentage,
      ratingEnabled,
      rating,
      isNewArrival,
      validUntil,
      featured,
      productImageUrl
    } = req.body;

    // Validation
    if (!category || !productName || !title || !description || !originalPrice || !validUntil) {
      return res.status(400).json({
        success: false,
        message: 'Please provide all required fields'
      });
    }

    let imageUrl;

    // Check if we have an uploaded file or a product image URL
    if (req.file) {
      imageUrl = `/uploads/offers/${req.file.filename}`;
    } else if (productImageUrl) {
      // ✅ CLEAN THE URL - Remove backend URL if it exists
      if (productImageUrl.startsWith('http://localhost:5000')) {
        imageUrl = productImageUrl.replace('http://localhost:5000', '');
      } else if (productImageUrl.startsWith(process.env.BACKEND_URL || '')) {
        imageUrl = productImageUrl.replace(process.env.BACKEND_URL || '', '');
      } else {
        imageUrl = productImageUrl;
      }
    } else {
      return res.status(400).json({
        success: false,
        message: 'Please upload an offer image or select a product with an image'
      });
    }

    // Create offer
    const offer = await Offer.create({
      category,
      productName,  // ✅ SAVE PRODUCT NAME
      title,
      description,
      originalPrice: Number(originalPrice),
      hasOffer: hasOffer === 'true' || hasOffer === true,
      offerPercentage: offerPercentage ? Number(offerPercentage) : 0,
      ratingEnabled: ratingEnabled === 'true' || ratingEnabled === true,
      rating: rating ? Number(rating) : 4,
      isNewArrival: isNewArrival === 'true' || isNewArrival === true,
      validUntil,
      image: imageUrl,  // ✅ SAVE CLEAN IMAGE PATH
      featured: featured === 'true' || featured === true,
      createdBy: req.user._id
    });

    const populatedOffer = await Offer.findById(offer._id)
      .populate('createdBy', 'name email');

    res.status(201).json({
      success: true,
      message: 'Offer created successfully',
      data: populatedOffer
    });
  } catch (error) {
    console.error('Create offer error:', error);

    if (req.file) {
      const filePath = path.join(__dirname, '..', 'uploads', 'offers', req.file.filename);
      if (fs.existsSync(filePath)) {
        fs.unlinkSync(filePath);
      }
    }

    res.status(500).json({
      success: false,
      message: 'Error creating offer',
      error: error.message
    });
  }
};

// @desc    Update offer
// @route   PUT /api/offers/:id
// @access  Private/Admin
export const updateOffer = async (req, res) => {
  try {
    let offer = await Offer.findById(req.params.id);

    if (!offer) {
      if (req.file) {
        const filePath = path.join(__dirname, '..', 'uploads', 'offers', req.file.filename);
        if (fs.existsSync(filePath)) {
          fs.unlinkSync(filePath);
        }
      }

      return res.status(404).json({
        success: false,
        message: 'Offer not found'
      });
    }

    const {
      category,
      productName,  // ✅ ADD THIS
      title,
      description,
      originalPrice,
      hasOffer,
      offerPercentage,
      ratingEnabled,
      rating,
      isNewArrival,
      validUntil,
      featured,
      isActive,
      productImageUrl
    } = req.body;

    // Update fields
    if (category) offer.category = category;
    if (productName) offer.productName = productName;  // ✅ UPDATE PRODUCT NAME
    if (title) offer.title = title;
    if (description) offer.description = description;
    if (originalPrice) offer.originalPrice = Number(originalPrice);
    if (hasOffer !== undefined) offer.hasOffer = hasOffer === 'true' || hasOffer === true;
    if (offerPercentage !== undefined) offer.offerPercentage = Number(offerPercentage);
    if (ratingEnabled !== undefined) offer.ratingEnabled = ratingEnabled === 'true' || ratingEnabled === true;
    if (rating !== undefined) offer.rating = Number(rating);
    if (isNewArrival !== undefined) offer.isNewArrival = isNewArrival === 'true' || isNewArrival === true;
    if (validUntil) offer.validUntil = validUntil;
    if (featured !== undefined) offer.featured = featured === 'true' || featured === true;
    if (isActive !== undefined) offer.isActive = isActive === 'true' || isActive === true;

    // Handle image update
    if (req.file) {
      // Delete old image if it's a file upload (not a product image URL)
      if (offer.image && offer.image.startsWith('/uploads/offers/')) {
        const oldImagePath = path.join(__dirname, '..', offer.image);
        if (fs.existsSync(oldImagePath)) {
          fs.unlinkSync(oldImagePath);
        }
      }

      offer.image = `/uploads/offers/${req.file.filename}`;
    } else if (productImageUrl) {
      // ✅ CLEAN THE URL
      if (productImageUrl.startsWith('http://localhost:5000')) {
        offer.image = productImageUrl.replace('http://localhost:5000', '');
      } else if (productImageUrl.startsWith(process.env.BACKEND_URL || '')) {
        offer.image = productImageUrl.replace(process.env.BACKEND_URL || '', '');
      } else {
        offer.image = productImageUrl;
      }
    }

    await offer.save();

    const updatedOffer = await Offer.findById(offer._id)
      .populate('createdBy', 'name email');

    res.status(200).json({
      success: true,
      message: 'Offer updated successfully',
      data: updatedOffer
    });
  } catch (error) {
    console.error('Update offer error:', error);

    if (req.file) {
      const filePath = path.join(__dirname, '..', 'uploads', 'offers', req.file.filename);
      if (fs.existsSync(filePath)) {
        fs.unlinkSync(filePath);
      }
    }

    res.status(500).json({
      success: false,
      message: 'Error updating offer',
      error: error.message
    });
  }
};

// @desc    Delete offer
// @route   DELETE /api/offers/:id
// @access  Private/Admin
export const deleteOffer = async (req, res) => {
  try {
    const offer = await Offer.findById(req.params.id);

    if (!offer) {
      return res.status(404).json({
        success: false,
        message: 'Offer not found'
      });
    }

    // Delete image file
    if (offer.image) {
      const imagePath = path.join(__dirname, '..', offer.image);
      if (fs.existsSync(imagePath)) {
        fs.unlinkSync(imagePath);
      }
    }

    await Offer.findByIdAndDelete(req.params.id);

    res.status(200).json({
      success: true,
      message: 'Offer deleted successfully',
      data: {}
    });
  } catch (error) {
    console.error('Delete offer error:', error);
    res.status(500).json({
      success: false,
      message: 'Error deleting offer',
      error: error.message
    });
  }
};

// @desc    Toggle offer status (active/inactive)
// @route   PATCH /api/offers/:id/toggle
// @access  Private/Admin
export const toggleOfferStatus = async (req, res) => {
  try {
    const offer = await Offer.findById(req.params.id);

    if (!offer) {
      return res.status(404).json({
        success: false,
        message: 'Offer not found'
      });
    }

    offer.isActive = !offer.isActive;
    await offer.save();

    const updatedOffer = await Offer.findById(offer._id)
      .populate('createdBy', 'name email');

    res.status(200).json({
      success: true,
      message: `Offer ${offer.isActive ? 'activated' : 'deactivated'} successfully`,
      data: updatedOffer
    });
  } catch (error) {
    console.error('Toggle offer status error:', error);
    res.status(500).json({
      success: false,
      message: 'Error toggling offer status',
      error: error.message
    });
  }
};

// @desc    Toggle offer featured status
// @route   PATCH /api/offers/:id/featured
// @access  Private/Admin
export const toggleOfferFeatured = async (req, res) => {
  try {
    const offer = await Offer.findById(req.params.id);

    if (!offer) {
      return res.status(404).json({
        success: false,
        message: 'Offer not found'
      });
    }

    offer.featured = !offer.featured;
    await offer.save();

    const updatedOffer = await Offer.findById(offer._id)
      .populate('createdBy', 'name email');

    res.status(200).json({
      success: true,
      message: `Offer ${offer.featured ? 'marked as featured' : 'removed from featured'} successfully`,
      data: updatedOffer
    });
  } catch (error) {
    console.error('Toggle offer featured error:', error);
    res.status(500).json({
      success: false,
      message: 'Error toggling offer featured status',
      error: error.message
    });
  }
};

// @desc    Toggle offer new arrival status
// @route   PATCH /api/offers/:id/new-arrival
// @access  Private/Admin
export const toggleOfferNewArrival = async (req, res) => {
  try {
    const offer = await Offer.findById(req.params.id);

    if (!offer) {
      return res.status(404).json({
        success: false,
        message: 'Offer not found'
      });
    }

    offer.isNewArrival = !offer.isNewArrival;
    await offer.save();

    const updatedOffer = await Offer.findById(offer._id)
      .populate('createdBy', 'name email');

    res.status(200).json({
      success: true,
      message: `Offer ${offer.isNewArrival ? 'marked as new arrival' : 'removed from new arrivals'} successfully`,
      data: updatedOffer
    });
  } catch (error) {
    console.error('Toggle offer new arrival error:', error);
    res.status(500).json({
      success: false,
      message: 'Error toggling offer new arrival status',
      error: error.message
    });
  }
};

// @desc    Get active offers only (for public)
// @route   GET /api/offers/active
// @access  Public
export const getActiveOffers = async (req, res) => {
  try {
    const offers = await Offer.find({
      isActive: true,
      validUntil: { $gte: new Date() } // Only future-dated offers
    })
      .populate('createdBy', 'name email')
      .sort({ featured: -1, createdAt: -1 }); // Featured first, then by date

    res.status(200).json({
      success: true,
      count: offers.length,
      data: offers
    });
  } catch (error) {
    console.error('Get active offers error:', error);
    res.status(500).json({
      success: false,
      message: 'Error fetching active offers',
      error: error.message
    });
  }
};