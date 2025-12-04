// src/routes/searchRoutes.js
import express from 'express';
import Product from '../models/productModel.js';

const router = express.Router();

// Search products with query parameter
// Example: /api/search?q=silk%20saree
router.get('/search', async (req, res) => {
  try {
    const { q } = req.query;

    if (!q) {
      return res.status(400).json({ 
        success: false, 
        message: 'Search query is required' 
      });
    }

    const keywords = q.trim().split(/\s+/);

    const searchCriteria = {
      $or: keywords.flatMap(word => [
        { name: { $regex: word, $options: 'i' } },
        { category: { $regex: word, $options: 'i' } }
      ])
    };

    const products = await Product.find(searchCriteria);

    res.status(200).json({
      success: true,
      count: products.length,
      data: products
    });
  } catch (error) {
    console.error('Search error:', error);
    res.status(500).json({ 
      success: false, 
      message: 'Server error',
      error: error.message 
    });
  }
});

export default router;