// src/controllers/bannercontroller.js
import Banner from '../models/Banner.js';
import fs from 'fs';
import path from 'path';

// @desc    Upload banners
// @route   POST /api/banners/upload
// @access  Public (Add auth middleware later for admin only)
export const uploadBanners = async (req, res) => {
  try {
    if (!req.files || req.files.length === 0) {
      return res.status(400).json({
        success: false,
        message: 'Please upload at least one image',
      });
    }

    // Get the highest order number
    const maxOrderBanner = await Banner.findOne().sort({ order: -1 });
    let startOrder = maxOrderBanner ? maxOrderBanner.order + 1 : 0;

    // Create banner documents for all uploaded files
    const bannerPromises = req.files.map((file, index) => {
      return Banner.create({
        imagePath: file.path,
        imageUrl: `/${file.path.replace(/\\/g, '/')}`, // Convert Windows paths to URL format
        originalName: file.originalname,
        order: startOrder + index,
        isActive: true,
      });
    });

    const banners = await Promise.all(bannerPromises);

    res.status(201).json({
      success: true,
      message: `${banners.length} banner(s) uploaded successfully`,
      data: banners,
    });
  } catch (error) {
    console.error('Error uploading banners:', error);
    res.status(500).json({
      success: false,
      message: 'Error uploading banners',
      error: error.message,
    });
  }
};

// @desc    Get all banners
// @route   GET /api/banners
// @access  Public
export const getAllBanners = async (req, res) => {
  try {
    const banners = await Banner.find({ isActive: true }).sort({ order: 1 });

    res.status(200).json({
      success: true,
      count: banners.length,
      data: banners,
    });
  } catch (error) {
    console.error('Error fetching banners:', error);
    res.status(500).json({
      success: false,
      message: 'Error fetching banners',
      error: error.message,
    });
  }
};

// @desc    Get single banner
// @route   GET /api/banners/:id
// @access  Public
export const getBannerById = async (req, res) => {
  try {
    const banner = await Banner.findById(req.params.id);

    if (!banner) {
      return res.status(404).json({
        success: false,
        message: 'Banner not found',
      });
    }

    res.status(200).json({
      success: true,
      data: banner,
    });
  } catch (error) {
    console.error('Error fetching banner:', error);
    res.status(500).json({
      success: false,
      message: 'Error fetching banner',
      error: error.message,
    });
  }
};

// @desc    Delete single banner
// @route   DELETE /api/banners/:id
// @access  Public (Add auth middleware later for admin only)
export const deleteBanner = async (req, res) => {
  try {
    const banner = await Banner.findById(req.params.id);

    if (!banner) {
      return res.status(404).json({
        success: false,
        message: 'Banner not found',
      });
    }

    // Delete file from server
    if (fs.existsSync(banner.imagePath)) {
      fs.unlinkSync(banner.imagePath);
    }

    await Banner.findByIdAndDelete(req.params.id);

    res.status(200).json({
      success: true,
      message: 'Banner deleted successfully',
    });
  } catch (error) {
    console.error('Error deleting banner:', error);
    res.status(500).json({
      success: false,
      message: 'Error deleting banner',
      error: error.message,
    });
  }
};

// @desc    Delete all banners
// @route   DELETE /api/banners/all
// @access  Public (Add auth middleware later for admin only)
export const deleteAllBanners = async (req, res) => {
  try {
    const banners = await Banner.find();

    // Delete all files from server
    banners.forEach((banner) => {
      if (fs.existsSync(banner.imagePath)) {
        fs.unlinkSync(banner.imagePath);
      }
    });

    await Banner.deleteMany({});

    res.status(200).json({
      success: true,
      message: 'All banners deleted successfully',
    });
  } catch (error) {
    console.error('Error deleting all banners:', error);
    res.status(500).json({
      success: false,
      message: 'Error deleting all banners',
      error: error.message,
    });
  }
};

// @desc    Update banner order
// @route   PUT /api/banners/:id/order
// @access  Public (Add auth middleware later for admin only)
export const updateBannerOrder = async (req, res) => {
  try {
    const { order } = req.body;

    if (order === undefined) {
      return res.status(400).json({
        success: false,
        message: 'Order value is required',
      });
    }

    const banner = await Banner.findByIdAndUpdate(
      req.params.id,
      { order },
      { new: true, runValidators: true }
    );

    if (!banner) {
      return res.status(404).json({
        success: false,
        message: 'Banner not found',
      });
    }

    res.status(200).json({
      success: true,
      message: 'Banner order updated successfully',
      data: banner,
    });
  } catch (error) {
    console.error('Error updating banner order:', error);
    res.status(500).json({
      success: false,
      message: 'Error updating banner order',
      error: error.message,
    });
  }
};

// @desc    Toggle banner active status
// @route   PUT /api/banners/:id/toggle
// @access  Public (Add auth middleware later for admin only)
export const toggleBannerStatus = async (req, res) => {
  try {
    const banner = await Banner.findById(req.params.id);

    if (!banner) {
      return res.status(404).json({
        success: false,
        message: 'Banner not found',
      });
    }

    banner.isActive = !banner.isActive;
    await banner.save();

    res.status(200).json({
      success: true,
      message: `Banner ${banner.isActive ? 'activated' : 'deactivated'} successfully`,
      data: banner,
    });
  } catch (error) {
    console.error('Error toggling banner status:', error);
    res.status(500).json({
      success: false,
      message: 'Error toggling banner status',
      error: error.message,
    });
  }
};