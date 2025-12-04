// middleware/uploadmiddleware.js
import multer from 'multer';
import path from 'path';
import fs from 'fs';

// Create uploads directory if it doesn't exist
const bannerUploadDir = 'uploads/banners';
const experienceUploadDir = 'uploads/experiences';
const bestSellingUploadDir = 'uploads/bestselling';
const receiptUploadDir = 'uploads/receipts';
const productUploadDir = 'uploads/products';
const offerUploadDir = 'uploads/offers';

if (!fs.existsSync(bannerUploadDir)) {
  fs.mkdirSync(bannerUploadDir, { recursive: true });
}

if (!fs.existsSync(experienceUploadDir)) {
  fs.mkdirSync(experienceUploadDir, { recursive: true });
}

if (!fs.existsSync(bestSellingUploadDir)) {
  fs.mkdirSync(bestSellingUploadDir, { recursive: true });
}

if (!fs.existsSync(receiptUploadDir)) {
  fs.mkdirSync(receiptUploadDir, { recursive: true });
}

if (!fs.existsSync(productUploadDir)) {
  fs.mkdirSync(productUploadDir, { recursive: true });
}

if (!fs.existsSync(offerUploadDir)) {
  fs.mkdirSync(offerUploadDir, { recursive: true });
}

// Configure storage for banners
const bannerStorage = multer.diskStorage({
  destination: function (req, file, cb) {
    cb(null, bannerUploadDir);
  },
  filename: function (req, file, cb) {
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
    const ext = path.extname(file.originalname);
    cb(null, 'banner-' + uniqueSuffix + ext);
  }
});

// Configure storage for experience videos
const experienceStorage = multer.diskStorage({
  destination: function (req, file, cb) {
    cb(null, experienceUploadDir);
  },
  filename: function (req, file, cb) {
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
    const ext = path.extname(file.originalname);
    cb(null, 'experience-' + uniqueSuffix + ext);
  }
});

// Configure storage for best selling products
const bestSellingStorage = multer.diskStorage({
  destination: function (req, file, cb) {
    cb(null, bestSellingUploadDir);
  },
  filename: function (req, file, cb) {
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
    const ext = path.extname(file.originalname);
    cb(null, 'best-selling-' + uniqueSuffix + ext);
  }
});

// Configure storage for receipts
const receiptStorage = multer.diskStorage({
  destination: function (req, file, cb) {
    cb(null, receiptUploadDir);
  },
  filename: function (req, file, cb) {
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
    const ext = path.extname(file.originalname);
    cb(null, 'receipt-' + uniqueSuffix + ext);
  }
});

// Configure storage for products
const productStorage = multer.diskStorage({
  destination: function (req, file, cb) {
    cb(null, productUploadDir);
  },
  filename: function (req, file, cb) {
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
    const ext = path.extname(file.originalname);
    cb(null, 'product-' + uniqueSuffix + ext);
  }
});

// Configure storage for offers
const offerStorage = multer.diskStorage({
  destination: function (req, file, cb) {
    cb(null, offerUploadDir);
  },
  filename: function (req, file, cb) {
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
    const ext = path.extname(file.originalname);
    cb(null, 'offer-' + uniqueSuffix + ext);
  }
});

// File filter for images
const imageFileFilter = (req, file, cb) => {
  const allowedTypes = /jpeg|jpg|png|gif|webp/;
  const extname = allowedTypes.test(path.extname(file.originalname).toLowerCase());
  const mimetype = allowedTypes.test(file.mimetype);

  if (extname && mimetype) {
    cb(null, true);
  } else {
    cb(new Error('Only image files are allowed (jpeg, jpg, png, gif, webp)'), false);
  }
};

// File filter for videos
const videoFileFilter = (req, file, cb) => {
  const allowedTypes = /mp4|avi|mov|wmv|flv|webm|mkv/;
  const extname = allowedTypes.test(path.extname(file.originalname).toLowerCase());
  const mimetype = allowedTypes.test(file.mimetype);

  if (extname && mimetype) {
    cb(null, true);
  } else {
    cb(new Error('Only video files are allowed (mp4, avi, mov, wmv, flv, webm, mkv)'), false);
  }
};

// File filter for receipts (images and PDFs)
const receiptFileFilter = (req, file, cb) => {
  const allowedTypes = /jpeg|jpg|png|pdf/;
  const extname = allowedTypes.test(path.extname(file.originalname).toLowerCase());
  const mimetype = allowedTypes.test(file.mimetype);

  if (extname && mimetype) {
    cb(null, true);
  } else {
    cb(new Error('Only image files (jpeg, jpg, png) and PDFs are allowed for receipts'), false);
  }
};

// Multer configuration for banners
const bannerUpload = multer({
  storage: bannerStorage,
  fileFilter: imageFileFilter,
  limits: {
    fileSize: 5 * 1024 * 1024, // 5MB max file size
  }
});

// Multer configuration for experience videos
const experienceUpload = multer({
  storage: experienceStorage,
  fileFilter: videoFileFilter,
  limits: {
    fileSize: 200 * 1024 * 1024, // 200MB max file size
  }
});

// Multer configuration for best selling products
const bestSellingUpload = multer({
  storage: bestSellingStorage,
  fileFilter: imageFileFilter,
  limits: {
    fileSize: 5 * 1024 * 1024, // 5MB max file size
  }
});

// Multer configuration for receipts
const receiptUpload = multer({
  storage: receiptStorage,
  fileFilter: receiptFileFilter,
  limits: {
    fileSize: 5 * 1024 * 1024, // 5MB max file size
  }
});

// Multer configuration for products
const productUpload = multer({
  storage: productStorage,
  fileFilter: imageFileFilter,
  limits: {
    fileSize: 2 * 1024 * 1024, // 2MB max file size
  }
});

// Multer configuration for offers
const offerUpload = multer({
  storage: offerStorage,
  fileFilter: imageFileFilter,
  limits: {
    fileSize: 5 * 1024 * 1024, // 5MB max file size
  }
});

// Export middleware for multiple banner uploads
export const uploadBanners = bannerUpload.array('banners', 10);

// Export middleware for single banner upload
export const uploadSingleBanner = bannerUpload.single('banner');

// Export middleware for multiple video uploads
export const uploadVideos = experienceUpload.array('videos', 20);

// Export middleware for single video upload
export const uploadSingleVideo = experienceUpload.single('video');

// Export middleware for best selling product image upload
export const uploadBestSellingImage = bestSellingUpload.single('image');

// Export middleware for receipt upload
export const uploadReceiptFile = receiptUpload.single('receipt');

// Export middleware for product image upload
export const uploadProductImage = productUpload.single('image');

// Export middleware for offer image upload
export const uploadOfferImage = offerUpload.single('image');

// Error handling middleware
export const handleUploadError = (err, req, res, next) => {
  if (err instanceof multer.MulterError) {
    if (err.code === 'LIMIT_FILE_SIZE') {
      return res.status(400).json({
        success: false,
        message: 'File size too large. Maximum size is 2MB for product images, 5MB for other images, and 200MB for videos',
      });
    }
    if (err.code === 'LIMIT_FILE_COUNT') {
      return res.status(400).json({
        success: false,
        message: 'Too many files. Maximum 10 images or 20 videos allowed',
      });
    }
    return res.status(400).json({
      success: false,
      message: err.message,
    });
  } else if (err) {
    return res.status(400).json({
      success: false,
      message: err.message,
    });
  }
  next();
};

// Default export
export default uploadBestSellingImage;