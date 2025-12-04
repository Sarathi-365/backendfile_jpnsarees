// controllers/BestSellingController.js
import BestSelling from '../models/BestSellingModel.js';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

// ES6 __dirname alternative
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Get all best selling products
export const getBestSellingProducts = async (req, res) => {
  try {
    const products = await BestSelling.find().sort({ createdAt: -1 });
    
    // Add full URL to images
    const productsWithFullUrl = products.map(product => ({
      ...product.toObject(),
      image: product.image.startsWith('http') 
        ? product.image 
        : `${req.protocol}://${req.get('host')}${product.image}`
    }));
    
    res.status(200).json({
      success: true,
      count: productsWithFullUrl.length,
      data: productsWithFullUrl
    });
  } catch (error) {
    console.error('Error fetching best selling products:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch products',
      error: error.message
    });
  }
};

// Get a single best selling product by ID
export const getBestSellingProductById = async (req, res) => {
  try {
    const product = await BestSelling.findById(req.params.id);
    
    if (!product) {
      return res.status(404).json({
        success: false,
        message: 'Product not found'
      });
    }
    
    // Add full URL to image
    const productWithFullUrl = {
      ...product.toObject(),
      image: product.image.startsWith('http') 
        ? product.image 
        : `${req.protocol}://${req.get('host')}${product.image}`
    };
    
    res.status(200).json({
      success: true,
      data: productWithFullUrl
    });
  } catch (error) {
    console.error('Error fetching product:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch product',
      error: error.message
    });
  }
};

// Create a new best selling product
export const createBestSellingProduct = async (req, res) => {
  try {
    console.log('Request body:', req.body);
    console.log('Uploaded file:', req.file);

    const { name, price, oldPrice, discount, category, rating, reviews, badge, tagline, soldOut } = req.body;
    
    // Check if image was uploaded
    if (!req.file) {
      return res.status(400).json({
        success: false,
        message: 'Product image is required',
        error: 'No image file uploaded'
      });
    }
    
    // Create product object with proper type conversion
    const productData = {
      name,
      price: Number(price),
      oldPrice: oldPrice ? Number(oldPrice) : undefined,
      discount: discount ? Number(discount) : undefined,
      image: `/uploads/bestselling/${req.file.filename}`, // Save relative path
      category,
      rating: rating ? Number(rating) : 4.5,
      reviews: reviews ? Number(reviews) : 100,
      badge: badge || "NEW",
      tagline: tagline || "Premium Quality",
      soldOut: soldOut === 'true' || soldOut === true
    };

    console.log('Product data to save:', productData);

    const product = await BestSelling.create(productData);
    
    // Return product with full URL
    const productWithFullUrl = {
      ...product.toObject(),
      image: `${req.protocol}://${req.get('host')}${product.image}`
    };
    
    console.log('Product created successfully:', productWithFullUrl);
    
    res.status(201).json({
      success: true,
      message: 'Product created successfully',
      data: productWithFullUrl
    });
  } catch (error) {
    console.error('Error creating product:', error);
    
    // Delete uploaded file if product creation fails
    if (req.file) {
      const filePath = path.join(__dirname, '..', 'uploads', 'bestselling', req.file.filename);
      if (fs.existsSync(filePath)) {
        fs.unlinkSync(filePath);
      }
    }
    
    res.status(500).json({
      success: false,
      message: 'Failed to create product',
      error: error.message
    });
  }
};

// Update a best selling product
export const updateBestSellingProduct = async (req, res) => {
  try {
    const { name, price, oldPrice, discount, category, rating, reviews, badge, tagline, soldOut } = req.body;
    
    const product = await BestSelling.findById(req.params.id);
    
    if (!product) {
      return res.status(404).json({
        success: false,
        message: 'Product not found'
      });
    }
    
    // Update image if a new one was uploaded
    let imagePath = product.image;
    if (req.file) {
      // Delete old image if exists
      if (product.image) {
        const oldImagePath = path.join(__dirname, '..', product.image);
        if (fs.existsSync(oldImagePath)) {
          fs.unlinkSync(oldImagePath);
        }
      }
      imagePath = `/uploads/bestselling/${req.file.filename}`;
    }
    
    // Update product object
    const updateData = {
      name,
      price: Number(price),
      oldPrice: oldPrice ? Number(oldPrice) : undefined,
      discount: discount ? Number(discount) : undefined,
      image: imagePath,
      category,
      rating: rating ? Number(rating) : 4.5,
      reviews: reviews ? Number(reviews) : 100,
      badge: badge || "NEW",
      tagline: tagline || "Premium Quality",
      soldOut: soldOut === 'true' || soldOut === true
    };

    const updatedProduct = await BestSelling.findByIdAndUpdate(
      req.params.id,
      updateData,
      { new: true, runValidators: true }
    );
    
    // Return product with full URL
    const productWithFullUrl = {
      ...updatedProduct.toObject(),
      image: updatedProduct.image.startsWith('http') 
        ? updatedProduct.image 
        : `${req.protocol}://${req.get('host')}${updatedProduct.image}`
    };
    
    res.status(200).json({
      success: true,
      message: 'Product updated successfully',
      data: productWithFullUrl
    });
  } catch (error) {
    console.error('Error updating product:', error);
    
    // Delete uploaded file if update fails
    if (req.file) {
      const filePath = path.join(__dirname, '..', 'uploads', 'bestselling', req.file.filename);
      if (fs.existsSync(filePath)) {
        fs.unlinkSync(filePath);
      }
    }
    
    res.status(500).json({
      success: false,
      message: 'Failed to update product',
      error: error.message
    });
  }
};

// Delete a best selling product
export const deleteBestSellingProduct = async (req, res) => {
  try {
    const product = await BestSelling.findById(req.params.id);
    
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
    
    await BestSelling.findByIdAndDelete(req.params.id);
    
    res.status(200).json({
      success: true,
      message: 'Product deleted successfully'
    });
  } catch (error) {
    console.error('Error deleting product:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to delete product',
      error: error.message
    });
  }
};

// Toggle sold out status
export const toggleSoldOutStatus = async (req, res) => {
  try {
    const product = await BestSelling.findById(req.params.id);
    
    if (!product) {
      return res.status(404).json({
        success: false,
        message: 'Product not found'
      });
    }
    
    product.soldOut = !product.soldOut;
    await product.save();
    
    // Return product with full URL
    const productWithFullUrl = {
      ...product.toObject(),
      image: product.image.startsWith('http') 
        ? product.image 
        : `${req.protocol}://${req.get('host')}${product.image}`
    };
    
    res.status(200).json({
      success: true,
      message: `Product marked as ${product.soldOut ? 'sold out' : 'available'}`,
      data: productWithFullUrl
    });
  } catch (error) {
    console.error('Error toggling sold out status:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to update product status',
      error: error.message
    });
  }
};