// controllers/searchController.js
const Product = require('../models/productModel.js');

exports.searchProducts = async (req, res) => {
  try {
    const { q } = req.query;

    if (!q) {
      return res.status(400).json({ 
        success: false, 
        message: 'Search query is required' 
      });
    }

    // Split query into keywords for more comprehensive search
    const keywords = q.trim().split(/\s+/).filter(word => word.length > 0);

    // Build search criteria with multiple fields
    const searchCriteria = {
      $or: [
        // Search in product name
        ...keywords.map(word => ({
          name: { $regex: word, $options: 'i' }
        })),
        // Search in category
        ...keywords.map(word => ({
          category: { $regex: word, $options: 'i' }
        })),
        // Search in description (if available)
        ...keywords.map(word => ({
          description: { $regex: word, $options: 'i' }
        })),
        // Search in tags (if available)
        ...keywords.map(word => ({
          tags: { $regex: word, $options: 'i' }
        }))
      ]
    };

    // Add minimum match requirement for better results
    if (keywords.length > 1) {
      searchCriteria.$and = keywords.map(word => ({
        $or: [
          { name: { $regex: word, $options: 'i' } },
          { category: { $regex: word, $options: 'i' } },
          { description: { $regex: word, $options: 'i' } },
          { tags: { $regex: word, $options: 'i' } }
        ]
      }));
    }

    // Execute search with sorting by relevance
    const products = await Product.find(searchCriteria)
      .sort({ 
        // Prioritize exact name matches
        name: keywords.length === 1 ? 1 : 0,
        // Then by newest
        createdAt: -1 
      })
      .limit(50); // Limit results for performance

    // Calculate relevance score for each product
    const scoredProducts = products.map(product => {
      let score = 0;
      const nameLower = product.name.toLowerCase();
      const categoryLower = product.category.toLowerCase();
      const descriptionLower = (product.description || '').toLowerCase();
      const tagsLower = (product.tags || []).join(' ').toLowerCase();
      
      keywords.forEach(keyword => {
        const keywordLower = keyword.toLowerCase();
        
        // Exact match in name gets highest score
        if (nameLower === keywordLower) score += 10;
        // Partial match in name
        if (nameLower.includes(keywordLower)) score += 5;
        // Match in category
        if (categoryLower.includes(keywordLower)) score += 3;
        // Match in description
        if (descriptionLower.includes(keywordLower)) score += 2;
        // Match in tags
        if (tagsLower.includes(keywordLower)) score += 1;
      });
      
      return { ...product.toObject(), score };
    });

    // Sort by relevance score
    scoredProducts.sort((a, b) => b.score - a.score);

    res.status(200).json({
      success: true,
      count: scoredProducts.length,
      query: q,
      data: scoredProducts
    });
  } catch (error) {
    console.error('Search error:', error);
    res.status(500).json({ 
      success: false, 
      message: 'Server error during search',
      error: error.message 
    });
  }
};