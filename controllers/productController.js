// src/controllers/productController.js
import Product from '../models/productModel.js';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// @desc    Create new product
// @route   POST /api/products
// @access  Private/Admin
export const createProduct = async (req, res) => {
  try {
    const {
      category,
      name,
      description,
      originalPrice,
      hasOffer,
      offerPercentage,
      ratingEnabled,
      rating,
      isNewArrival
    } = req.body;

    // Validation
    if (!category || !name || !description || !originalPrice) {
      return res.status(400).json({
        success: false,
        message: 'Please provide all required fields'
      });
    }

    // Check if image was uploaded
    if (!req.file) {
      return res.status(400).json({
        success: false,
        message: 'Please upload an image'
      });
    }

    // Calculate final price based on offer (rounded to nearest integer)
    const price = hasOffer 
      ? Math.round(parseFloat(originalPrice) * (1 - parseFloat(offerPercentage) / 100))
      : Math.round(parseFloat(originalPrice));

    // Generate random reviews count
    const reviews = Math.floor(Math.random() * 50) + 10;

    // Create product with image path
    const product = await Product.create({
      category,
      name,
      description,
      price,
      originalPrice: Math.round(parseFloat(originalPrice)),
      hasOffer: hasOffer === 'true' || hasOffer === true,
      offerPercentage: hasOffer ? parseFloat(offerPercentage) || 0 : 0,
      ratingEnabled: ratingEnabled === 'true' || ratingEnabled === true,
      rating: ratingEnabled ? parseFloat(rating) || 0 : 0,
      reviews,
      isNewArrival: isNewArrival === 'true' || isNewArrival === true,
      image: `/uploads/products/${req.file.filename}`,
      createdBy: req.user._id
    });

    res.status(201).json({
      success: true,
      message: 'Product created successfully',
      data: product
    });

  } catch (error) {
    console.error('Create product error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to create product',
      error: error.message
    });
  }
};

// @desc    Get all products (with optional filters)
// @route   GET /api/products
// @access  Public
export const getAllProducts = async (req, res) => {
  try {
    const { category, isNewArrival, ratingEnabled } = req.query;
    
    // Build filter object
    const filter = {};
    if (category) filter.category = category;
    if (isNewArrival === 'true') filter.isNewArrival = true;
    if (ratingEnabled === 'true') filter.ratingEnabled = true;

    // Get products sorted by newest first
    const products = await Product.find(filter)
      .sort({ createdAt: -1 })
      .populate('createdBy', 'name email');

    res.status(200).json({
      success: true,
      count: products.length,
      data: products
    });

  } catch (error) {
    console.error('Get all products error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch products',
      error: error.message
    });
  }
};

// @desc    Get single product by ID
// @route   GET /api/products/:id
// @access  Public
export const getProductById = async (req, res) => {
  try {
    const product = await Product.findById(req.params.id)
      .populate('createdBy', 'name email');

    if (!product) {
      return res.status(404).json({
        success: false,
        message: 'Product not found'
      });
    }

    res.status(200).json({
      success: true,
      data: product
    });

  } catch (error) {
    console.error('Get product by ID error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch product',
      error: error.message
    });
  }
};

// @desc    Get products by category
// @route   GET /api/products/category/:category
// @access  Public
export const getProductsByCategory = async (req, res) => {
  try {
    const { category } = req.params;

    const products = await Product.find({ category })
      .sort({ createdAt: -1 })
      .populate('createdBy', 'name email');

    res.status(200).json({
      success: true,
      count: products.length,
      data: products
    });

  } catch (error) {
    console.error('Get products by category error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch products by category',
      error: error.message
    });
  }
};

// @desc    Get new arrivals only
// @route   GET /api/products/new-arrivals
// @access  Public
export const getNewArrivals = async (req, res) => {
  try {
    const products = await Product.find({ isNewArrival: true })
      .sort({ createdAt: -1 })
      .populate('createdBy', 'name email');

    res.status(200).json({
      success: true,
      count: products.length,
      data: products
    });

  } catch (error) {
    console.error('Get new arrivals error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch new arrivals',
      error: error.message
    });
  }
};

// @desc    Update product
// @route   PUT /api/products/:id
// @access  Private/Admin
export const updateProduct = async (req, res) => {
  try {
    const {
      category,
      name,
      description,
      originalPrice,
      hasOffer,
      offerPercentage,
      ratingEnabled,
      rating,
      isNewArrival
    } = req.body;

    const product = await Product.findById(req.params.id);

    if (!product) {
      return res.status(404).json({
        success: false,
        message: 'Product not found'
      });
    }

    // Calculate new price if offer changed (rounded to nearest integer)
    const price = hasOffer 
      ? Math.round(parseFloat(originalPrice) * (1 - parseFloat(offerPercentage) / 100))
      : Math.round(parseFloat(originalPrice));

    // Update fields
    product.category = category || product.category;
    product.name = name || product.name;
    product.description = description || product.description;
    product.originalPrice = originalPrice ? Math.round(parseFloat(originalPrice)) : product.originalPrice;
    product.price = price;
    product.hasOffer = hasOffer !== undefined ? (hasOffer === 'true' || hasOffer === true) : product.hasOffer;
    product.offerPercentage = hasOffer ? parseFloat(offerPercentage) || 0 : 0;
    product.ratingEnabled = ratingEnabled !== undefined ? (ratingEnabled === 'true' || ratingEnabled === true) : product.ratingEnabled;
    product.rating = ratingEnabled ? parseFloat(rating) || 0 : 0;
    product.isNewArrival = isNewArrival !== undefined ? (isNewArrival === 'true' || isNewArrival === true) : product.isNewArrival;

    // Update image if new file uploaded
    if (req.file) {
      // Delete old image if exists
      if (product.image) {
        const oldImagePath = path.join(__dirname, '..', product.image);
        if (fs.existsSync(oldImagePath)) {
          fs.unlinkSync(oldImagePath);
        }
      }
      product.image = `/uploads/products/${req.file.filename}`;
    }

    const updatedProduct = await product.save();

    res.status(200).json({
      success: true,
      message: 'Product updated successfully',
      data: updatedProduct
    });

  } catch (error) {
    console.error('Update product error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to update product',
      error: error.message
    });
  }
};

// @desc    Delete product
// @route   DELETE /api/products/:id
// @access  Private/Admin
export const deleteProduct = async (req, res) => {
  try {
    const product = await Product.findById(req.params.id);

    if (!product) {
      return res.status(404).json({
        success: false,
        message: 'Product not found'
      });
    }

    // Delete image file if exists
    if (product.image) {
      const imagePath = path.join(__dirname, '..', product.image);
      if (fs.existsSync(imagePath)) {
        fs.unlinkSync(imagePath);
      }
    }

    await product.deleteOne();

    res.status(200).json({
      success: true,
      message: 'Product deleted successfully',
      data: {}
    });

  } catch (error) {
    console.error('Delete product error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to delete product',
      error: error.message
    });
  }
};

// @desc    Get product statistics
// @route   GET /api/products/stats
// @access  Private/Admin
export const getProductStats = async (req, res) => {
  try {
    const totalProducts = await Product.countDocuments();
    const newArrivals = await Product.countDocuments({ isNewArrival: true });
    const productsWithOffers = await Product.countDocuments({ hasOffer: true });
    const productsWithRatings = await Product.countDocuments({ ratingEnabled: true });

    // Count products by category
    const categoryStats = await Product.aggregate([
      { $group: { _id: '$category', count: { $sum: 1 } } },
      { $sort: { count: -1 } }
    ]);

    res.status(200).json({
      success: true,
      data: {
        totalProducts,
        newArrivals,
        productsWithOffers,
        productsWithRatings,
        categoryStats
      }
    });
  } catch (error) {
    console.error('Get product stats error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch product statistics',
      error: error.message
    });
  }
};