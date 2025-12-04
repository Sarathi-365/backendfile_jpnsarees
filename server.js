import dotenv from 'dotenv';
import express from 'express';
import cors from 'cors';
import path from 'path';
import { fileURLToPath } from 'url';
import connectDB from './Config/db.js';
import bannerRoutes from './routes/bannerroutes.js';
import experienceRoutes from './routes/experienceroutes.js';
import bestSellingRoutes from './routes/BestSellingRoutes.js';
import orderRoutes from './routes/orderRoutes.js';
import adminUserRoutes from './routes/adminUserRoutes.js';
import authRoutes from './routes/authRoutes.js';
import productRoutes from './routes/productRoutes.js';
import offerRoutes from './routes/offerRoutes.js';
import cartRoutes from './routes/cartRoutes.js';
import paymentRoutes from './routes/paymentRoutes.js';    // ✅ ADD THIS LINE

// Load environment variables
dotenv.config();

// ES6 __dirname alternative
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();

// Connect to MongoDB
connectDB();

// Middleware - CORS Configuration (MUST BE BEFORE ROUTES)
app.use(cors({
  origin: "*",
  credentials: false
}));

// Body parsing middleware
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Serve static files (MUST BE BEFORE ROUTES)
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));

// Add logging middleware to debug
app.use((req, res, next) => {
  console.log(`${req.method} ${req.url}`);
  next();
});

// Routes
app.use('/auth', authRoutes);
app.use('/banners', bannerRoutes);
app.use('/experiences', experienceRoutes);
app.use('/bestselling', bestSellingRoutes);
app.use('/orders', orderRoutes);
app.use('/adminusers', adminUserRoutes);
app.use('/products', productRoutes);
app.use('/offers', offerRoutes);
app.use('/cart', cartRoutes);
app.use('/payment', paymentRoutes);       // ✅ ADD THIS LINE

// Health check
app.get('/health', (req, res) => {
  res.json({ 
    status: 'OK', 
    message: 'Server is running',
    timestamp: new Date().toISOString(),
    uploadsPath: path.join(__dirname, 'uploads')
  });
});

// Test static file serving
app.get('/test-upload', (req, res) => {
  const fs = require('fs');
  const uploadPath = path.join(__dirname, 'uploads', 'bestselling');
  
  fs.readdir(uploadPath, (err, files) => {
    if (err) {
      return res.status(500).json({
        success: false,
        error: err.message
      });
    }
    
    res.json({
      success: true,
      path: uploadPath,
      files: files,
      sampleUrl: files.length > 0 ? `http://localhost:${PORT}/uploads/bestselling/${files[0]}` : null
    });
  });
});

// 404 handler
app.use((req, res) => {
  res.status(404).json({
    success: false,
    message: `Route not found: ${req.method} ${req.url}`
  });
});

// Error handling middleware
app.use((err, req, res, next) => {
  console.error('Error:', err.stack);
  res.status(err.status || 500).json({
    success: false,
    message: err.message || 'Internal Server Error',
    error: process.env.NODE_ENV === 'development' ? err.stack : undefined
  });
});

const PORT = process.env.PORT || 3013;

app.listen(PORT, () => {
  console.log(`🚀 Server running on port ${PORT}`);
  console.log(`📁 Static files served from: ${path.join(__dirname, 'uploads')}`);
  console.log(`🌐 CORS enabled for: http://localhost:5173`);
  console.log(`🖼️ Test image access: http://localhost:${PORT}/uploads/bestselling/`);
  console.log(`📦 Order API ready: http://localhost:${PORT}/api/orders`);
  console.log(`🔐 Auth API ready: http://localhost:${PORT}/api/auth`);
  console.log(`👥 Admin User API ready: http://localhost:${PORT}/api/adminusers`);
  console.log(`🛍️ Product API ready: http://localhost:${PORT}/api/products`);
  console.log(`🎁 Offer API ready: http://localhost:${PORT}/api/offers`);
  console.log(`🛒 Cart API ready: http://localhost:${PORT}/api/cart`);
  console.log(`💳 Payment API ready: http://localhost:${PORT}/api/payment`);
});