import Order from '../models/Order.js';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// @desc    Get all orders
// @route   GET /api/orders
// @access  Admin
export const getAllOrders = async (req, res) => {
  try {
    const orders = await Order.find()
      .sort({ createdAt: -1 }) // Latest orders first
      .lean();

    // Format orders for frontend
    const formattedOrders = orders.map(order => ({
      ...order,
      id: order._id.toString(),
      date: order.createdAt.toISOString().split('T')[0]
    }));

    res.status(200).json({
      success: true,
      count: formattedOrders.length,
      data: formattedOrders
    });
  } catch (error) {
    console.error('Error fetching orders:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch orders',
      error: error.message
    });
  }
};

// @desc    Get orders for a specific user
// @route   GET /api/orders/user/:userId
// @access  Public (User can see their own orders)
export const getUserOrders = async (req, res) => {
  try {
    const { userId } = req.params;

    if (!userId) {
      return res.status(400).json({
        success: false,
        message: 'User ID is required'
      });
    }

    // Convert email to lowercase to match the database schema
    const searchEmail = userId.toLowerCase().trim();

    // 🔍 DEBUG: Check what's in the database
    const allOrders = await Order.find().lean();
    console.log('📊 Total orders in DB:', allOrders.length);
    console.log('🔍 Searching for email:', searchEmail);
    if (allOrders.length > 0) {
      console.log('📧 Sample emails in DB:', allOrders.map(o => o.customer.email));
    }

    // Find orders by customer email
    const orders = await Order.find({ 'customer.email': searchEmail })
      .sort({ createdAt: -1 })
      .lean();

    console.log('✅ Found orders:', orders.length);

    // Format orders for frontend
    const formattedOrders = orders.map(order => ({
      ...order,
      id: order._id.toString(),
      date: order.createdAt.toISOString().split('T')[0]
    }));

    res.status(200).json({
      success: true,
      count: formattedOrders.length,
      data: formattedOrders
    });
  } catch (error) {
    console.error('Error fetching user orders:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch user orders',
      error: error.message
    });
  }
};

// @desc    Get single order by ID
// @route   GET /api/orders/:id
// @access  Admin
export const getOrderById = async (req, res) => {
  try {
    const order = await Order.findById(req.params.id).lean();

    if (!order) {
      return res.status(404).json({
        success: false,
        message: 'Order not found'
      });
    }

    // Format order for frontend
    const formattedOrder = {
      ...order,
      id: order._id.toString(),
      date: order.createdAt.toISOString().split('T')[0]
    };

    res.status(200).json({
      success: true,
      data: formattedOrder
    });
  } catch (error) {
    console.error('Error fetching order:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch order',
      error: error.message
    });
  }
};

// @desc    Create new order
// @route   POST /api/orders
// @access  Public (from checkout)
export const createOrder = async (req, res) => {
  try {
    const { customer, products, subtotal, shipping, discount, total, paymentMethod } = req.body;

    // Validation
    if (!customer || !products || !total || !paymentMethod) {
      return res.status(400).json({
        success: false,
        message: 'Please provide all required fields'
      });
    }

    if (!products || products.length === 0) {
      return res.status(400).json({
        success: false,
        message: 'Order must contain at least one product'
      });
    }

    // Create order
    const order = await Order.create({
      customer,
      products,
      subtotal,
      shipping,
      discount,
      total,
      paymentMethod,
      status: 'Paid'
    });

    // Format response
    const formattedOrder = {
      ...order.toObject(),
      id: order._id.toString(),
      date: order.createdAt.toISOString().split('T')[0]
    };

    res.status(201).json({
      success: true,
      message: 'Order created successfully',
      data: formattedOrder
    });
  } catch (error) {
    console.error('Error creating order:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to create order',
      error: error.message
    });
  }
};

// @desc    Update order status
// @route   PATCH /api/orders/:id/status
// @access  Admin
export const updateOrderStatus = async (req, res) => {
  try {
    const { status } = req.body;

    if (!status) {
      return res.status(400).json({
        success: false,
        message: 'Please provide status'
      });
    }

    // Valid statuses
    const validStatuses = ['Paid', 'Processing', 'Shipped', 'Delivered', 'Cancelled'];
    if (!validStatuses.includes(status)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid status value'
      });
    }

    const order = await Order.findById(req.params.id);

    if (!order) {
      return res.status(404).json({
        success: false,
        message: 'Order not found'
      });
    }

    // Update status
    order.status = status;

    // Add to status history
    order.statusHistory.push({
      status: status,
      updatedAt: new Date(),
      updatedBy: 'Admin'
    });

    await order.save();

    // Format response
    const formattedOrder = {
      ...order.toObject(),
      id: order._id.toString(),
      date: order.createdAt.toISOString().split('T')[0]
    };

    res.status(200).json({
      success: true,
      message: 'Order status updated successfully',
      data: formattedOrder
    });
  } catch (error) {
    console.error('Error updating order status:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to update order status',
      error: error.message
    });
  }
};

// @desc    Upload order receipt
// @route   PATCH /api/orders/:id/receipt
// @access  Admin
export const uploadOrderReceipt = async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({
        success: false,
        message: 'Please upload a receipt file'
      });
    }

    const order = await Order.findById(req.params.id);

    if (!order) {
      // Delete uploaded file if order not found
      if (req.file) {
        fs.unlinkSync(req.file.path);
      }
      return res.status(404).json({
        success: false,
        message: 'Order not found'
      });
    }

    // Delete old receipt if exists
    if (order.receipt) {
      const oldReceiptPath = path.join(__dirname, '..', order.receipt);
      if (fs.existsSync(oldReceiptPath)) {
        fs.unlinkSync(oldReceiptPath);
      }
    }

    // Update order with new receipt path
    order.receipt = `uploads/receipts/${req.file.filename}`;
    await order.save();

    // Format response
    const formattedOrder = {
      ...order.toObject(),
      id: order._id.toString(),
      date: order.createdAt.toISOString().split('T')[0]
    };

    res.status(200).json({
      success: true,
      message: 'Receipt uploaded successfully',
      data: formattedOrder
    });
  } catch (error) {
    console.error('Error uploading receipt:', error);
    // Delete uploaded file on error
    if (req.file) {
      fs.unlinkSync(req.file.path);
    }
    res.status(500).json({
      success: false,
      message: 'Failed to upload receipt',
      error: error.message
    });
  }
};

// @desc    Update order details
// @route   PUT /api/orders/:id
// @access  Admin
export const updateOrder = async (req, res) => {
  try {
    const { trackingNumber, notes } = req.body;

    const order = await Order.findById(req.params.id);

    if (!order) {
      return res.status(404).json({
        success: false,
        message: 'Order not found'
      });
    }

    // Update fields if provided
    if (trackingNumber !== undefined) order.trackingNumber = trackingNumber;
    if (notes !== undefined) order.notes = notes;

    await order.save();

    // Format response
    const formattedOrder = {
      ...order.toObject(),
      id: order._id.toString(),
      date: order.createdAt.toISOString().split('T')[0]
    };

    res.status(200).json({
      success: true,
      message: 'Order updated successfully',
      data: formattedOrder
    });
  } catch (error) {
    console.error('Error updating order:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to update order',
      error: error.message
    });
  }
};

// @desc    Delete order
// @route   DELETE /api/orders/:id
// @access  Admin
export const deleteOrder = async (req, res) => {
  try {
    const order = await Order.findById(req.params.id);

    if (!order) {
      return res.status(404).json({
        success: false,
        message: 'Order not found'
      });
    }

    // Delete receipt file if exists
    if (order.receipt) {
      const receiptPath = path.join(__dirname, '..', order.receipt);
      if (fs.existsSync(receiptPath)) {
        fs.unlinkSync(receiptPath);
      }
    }

    await order.deleteOne();

    res.status(200).json({
      success: true,
      message: 'Order deleted successfully'
    });
  } catch (error) {
    console.error('Error deleting order:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to delete order',
      error: error.message
    });
  }
};

// @desc    Get order statistics
// @route   GET /api/orders/stats
// @access  Admin
export const getOrderStats = async (req, res) => {
  try {
    const totalOrders = await Order.countDocuments();
    const processingOrders = await Order.countDocuments({ status: 'Processing' });
    const shippedOrders = await Order.countDocuments({ status: 'Shipped' });
    const deliveredOrders = await Order.countDocuments({ status: 'Delivered' });

    // Calculate total revenue
    const revenueResult = await Order.aggregate([
      { $match: { status: { $ne: 'Cancelled' } } },
      { $group: { _id: null, totalRevenue: { $sum: '$total' } } }
    ]);

    const totalRevenue = revenueResult.length > 0 ? revenueResult[0].totalRevenue : 0;

    res.status(200).json({
      success: true,
      data: {
        totalOrders,
        processingOrders,
        shippedOrders,
        deliveredOrders,
        totalRevenue
      }
    });
  } catch (error) {
    console.error('Error fetching order stats:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch order statistics',
      error: error.message
    });
  }
};