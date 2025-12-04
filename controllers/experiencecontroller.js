import Experience from '../models/Experience.js';
import fs from 'fs';
import path from 'path';

// @desc    Upload experience videos
// @route   POST /api/experiences/upload
// @access  Public (Add auth middleware later for admin only)
export const uploadVideos = async (req, res) => {
  try {
    if (!req.files || req.files.length === 0) {
      return res.status(400).json({
        success: false,
        message: 'Please upload at least one video',
      });
    }

    // Get the highest order number
    const maxOrderExperience = await Experience.findOne().sort({ order: -1 });
    let startOrder = maxOrderExperience ? maxOrderExperience.order + 1 : 0;

    // Create experience documents for all uploaded files
    const experiencePromises = req.files.map((file, index) => {
      return Experience.create({
        videoPath: file.path,
        videoUrl: `/${file.path.replace(/\\/g, '/')}`, // Convert Windows paths to URL format
        originalName: file.originalname,
        title: `Experience Video ${startOrder + index + 1}`,
        order: startOrder + index,
        isActive: true,
        size: file.size,
      });
    });

    const experiences = await Promise.all(experiencePromises);

    res.status(201).json({
      success: true,
      message: `${experiences.length} video(s) uploaded successfully`,
      data: experiences,
    });
  } catch (error) {
    console.error('Error uploading videos:', error);
    res.status(500).json({
      success: false,
      message: 'Error uploading videos',
      error: error.message,
    });
  }
};

// @desc    Get all experience videos
// @route   GET /api/experiences
// @access  Public
export const getAllExperiences = async (req, res) => {
  try {
    const experiences = await Experience.find({ isActive: true }).sort({ order: 1 });

    res.status(200).json({
      success: true,
      count: experiences.length,
      data: experiences,
    });
  } catch (error) {
    console.error('Error fetching experiences:', error);
    res.status(500).json({
      success: false,
      message: 'Error fetching experiences',
      error: error.message,
    });
  }
};

// @desc    Get single experience video
// @route   GET /api/experiences/:id
// @access  Public
export const getExperienceById = async (req, res) => {
  try {
    const experience = await Experience.findById(req.params.id);

    if (!experience) {
      return res.status(404).json({
        success: false,
        message: 'Experience video not found',
      });
    }

    res.status(200).json({
      success: true,
      data: experience,
    });
  } catch (error) {
    console.error('Error fetching experience:', error);
    res.status(500).json({
      success: false,
      message: 'Error fetching experience',
      error: error.message,
    });
  }
};

// @desc    Update experience video title
// @route   PUT /api/experiences/:id/title
// @access  Public (Add auth middleware later for admin only)
export const updateExperienceTitle = async (req, res) => {
  try {
    const { title } = req.body;

    if (!title) {
      return res.status(400).json({
        success: false,
        message: 'Title is required',
      });
    }

    const experience = await Experience.findByIdAndUpdate(
      req.params.id,
      { title },
      { new: true, runValidators: true }
    );

    if (!experience) {
      return res.status(404).json({
        success: false,
        message: 'Experience video not found',
      });
    }

    res.status(200).json({
      success: true,
      message: 'Experience title updated successfully',
      data: experience,
    });
  } catch (error) {
    console.error('Error updating experience title:', error);
    res.status(500).json({
      success: false,
      message: 'Error updating experience title',
      error: error.message,
    });
  }
};

// @desc    Delete single experience video
// @route   DELETE /api/experiences/:id
// @access  Public (Add auth middleware later for admin only)
export const deleteExperience = async (req, res) => {
  try {
    const experience = await Experience.findById(req.params.id);

    if (!experience) {
      return res.status(404).json({
        success: false,
        message: 'Experience video not found',
      });
    }

    // Delete file from server
    if (fs.existsSync(experience.videoPath)) {
      fs.unlinkSync(experience.videoPath);
    }

    // Update order for remaining experiences
    await Experience.updateMany(
      { order: { $gt: experience.order } },
      { $inc: { order: -1 } }
    );

    await Experience.findByIdAndDelete(req.params.id);

    res.status(200).json({
      success: true,
      message: 'Experience video deleted successfully',
    });
  } catch (error) {
    console.error('Error deleting experience:', error);
    res.status(500).json({
      success: false,
      message: 'Error deleting experience',
      error: error.message,
    });
  }
};

// @desc    Delete all experience videos
// @route   DELETE /api/experiences/all
// @access  Public (Add auth middleware later for admin only)
export const deleteAllExperiences = async (req, res) => {
  try {
    const experiences = await Experience.find();

    // Delete all files from server
    experiences.forEach((experience) => {
      if (fs.existsSync(experience.videoPath)) {
        fs.unlinkSync(experience.videoPath);
      }
    });

    await Experience.deleteMany({});

    res.status(200).json({
      success: true,
      message: 'All experience videos deleted successfully',
    });
  } catch (error) {
    console.error('Error deleting all experiences:', error);
    res.status(500).json({
      success: false,
      message: 'Error deleting all experiences',
      error: error.message,
    });
  }
};

// @desc    Update experience order
// @route   PUT /api/experiences/:id/order
// @access  Public (Add auth middleware later for admin only)
export const updateExperienceOrder = async (req, res) => {
  try {
    const { order } = req.body;

    if (order === undefined) {
      return res.status(400).json({
        success: false,
        message: 'Order value is required',
      });
    }

    const experience = await Experience.findById(req.params.id);

    if (!experience) {
      return res.status(404).json({
        success: false,
        message: 'Experience video not found',
      });
    }

    const oldOrder = experience.order;

    // Update order for affected experiences
    if (order > oldOrder) {
      // Moving to a higher position
      await Experience.updateMany(
        { order: { $gt: oldOrder, $lte: order } },
        { $inc: { order: -1 } }
      );
    } else {
      // Moving to a lower position
      await Experience.updateMany(
        { order: { $gte: order, $lt: oldOrder } },
        { $inc: { order: 1 } }
      );
    }

    // Update the current experience's order
    experience.order = order;
    await experience.save();

    res.status(200).json({
      success: true,
      message: 'Experience order updated successfully',
      data: experience,
    });
  } catch (error) {
    console.error('Error updating experience order:', error);
    res.status(500).json({
      success: false,
      message: 'Error updating experience order',
      error: error.message,
    });
  }
};

// @desc    Toggle experience active status
// @route   PUT /api/experiences/:id/toggle
// @access  Public (Add auth middleware later for admin only)
export const toggleExperienceStatus = async (req, res) => {
  try {
    const experience = await Experience.findById(req.params.id);

    if (!experience) {
      return res.status(404).json({
        success: false,
        message: 'Experience video not found',
      });
    }

    experience.isActive = !experience.isActive;
    await experience.save();

    res.status(200).json({
      success: true,
      message: `Experience ${experience.isActive ? 'activated' : 'deactivated'} successfully`,
      data: experience,
    });
  } catch (error) {
    console.error('Error toggling experience status:', error);
    res.status(500).json({
      success: false,
      message: 'Error toggling experience status',
      error: error.message,
    });
  }
};