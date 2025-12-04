// controllers/paymentController.js
import { razorpayInstance } from '../Config/razorpayConfig.js';
import crypto from 'crypto';
import Order from '../models/Order.js';
// @desc    Create Razorpay Order
// @route   POST /api/payment/create-order
// @access  Public
export const createRazorpayOrder = async (req, res) => {
  try {
    const { amount, currency, receipt, notes } = req.body;

    if (!amount || amount <= 0) {
      return res.status(400).json({ success: false, message: 'Invalid amount' });
    }

    const options = {
      amount: amount * 100, // Convert to paise
      currency: currency || 'INR',
      receipt: receipt || `receipt_${Date.now()}`,
      notes: notes || {},
    };
    
    const order = await razorpayInstance.orders.create(options);
    res.status(200).json({ success: true, data: order });
  } catch (error) {
    console.error('Error creating Razorpay order:', error);
    res.status(500).json({ success: false, message: 'Failed to create payment order', error: error.message });
  }
};
// @desc    Verify Razorpay Payment
// @route   POST /api/payment/verify
// @access  Public
export const verifyRazorpayPayment = async (req, res) => {
  try {
    const { razorpay_order_id, razorpay_payment_id, razorpay_signature, orderData } = req.body;
    // Verify signature
    const sign = razorpay_order_id + '|' + razorpay_payment_id;
    const expectedSign = crypto
      .createHmac('sha256', process.env.RAZORPAY_KEY_SECRET)
      .update(sign.toString())
      .digest('hex');

    if (razorpay_signature !== expectedSign) {
      return res.status(400).json({ success: false, message: 'Invalid payment signature' });
    }
    // Payment verified, save order
    if (orderData) {
      const order = await Order.create({
        ...orderData,
        paymentStatus: 'Paid',
        status: 'Paid',
        razorpayOrderId: razorpay_order_id,
        razorpayPaymentId: razorpay_payment_id,
      });
      return res.status(200).json({ success: true, message: 'Payment verified successfully', data: order });
    }

    res.status(200).json({ success: true, message: 'Payment verified successfully' });
  } catch (error) {
    console.error('Error verifying payment:', error);
    res.status(500).json({ success: false, message: 'Payment verification failed', error: error.message });
  }
};

// @desc    Get Razorpay Key
// @route   GET /api/payment/key
// @access  Public
export const getRazorpayKey = async (req, res) => {
  try {
    res.status(200).json({ success: true, key: process.env.RAZORPAY_KEY_ID });
  } catch (error) {
    console.error('Error getting Razorpay key:', error);
    res.status(500).json({ success: false, message: 'Failed to get Razorpay key', error: error.message });
  }
};

// @desc    Handle Razorpay Webhook
// @route   POST /api/payment/webhook
// @access  Public (Razorpay calls this)
export const handleRazorpayWebhook = async (req, res) => {
  try {
    const webhookSecret = process.env.RAZORPAY_WEBHOOK_SECRET;
    const webhookSignature = req.headers['x-razorpay-signature'];
    
    if (!webhookSignature) {
      console.error('❌ Webhook signature missing');
      return res.status(400).json({ success: false, message: 'Webhook signature missing' });
    }
    const expectedSignature = crypto
      .createHmac('sha256', webhookSecret)
      .update(JSON.stringify(req.body))
      .digest('hex');

    if (webhookSignature !== expectedSignature) {
      console.error('❌ Invalid webhook signature');
      return res.status(400).json({ success: false, message: 'Invalid signature' });
    }

    console.log('✅ Webhook verified successfully');
    
    const { event, payload } = req.body;
    const paymentEntity = payload.payment.entity;

    console.log(`📬 Webhook Event: ${event}`);
    const eventHandlers = {
      'payment.captured': async () => {
        console.log('✅ Payment successful:', paymentEntity.id);
        const order = await Order.findOne({ razorpayOrderId: paymentEntity.order_id });
        if (order) {
          order.paymentStatus = 'Paid';
          order.status = 'Processing';
          order.razorpayPaymentId = paymentEntity.id;
          await order.save();
          console.log('✅ Order updated:', order._id);
        }
      },
      'order.paid': async () => {
        console.log('✅ Order paid:', paymentEntity.id);
        const order = await Order.findOne({ razorpayOrderId: paymentEntity.order_id });
        if (order) {
          order.paymentStatus = 'Paid';
          order.status = 'Processing';
          order.razorpayPaymentId = paymentEntity.id;
          await order.save();
          console.log('✅ Order updated:', order._id);
        }
      },
      'payment.failed': async () => {
        console.log('❌ Payment failed:', paymentEntity.id);
        const order = await Order.findOne({ razorpayOrderId: paymentEntity.order_id });
        if (order) {
          order.paymentStatus = 'Failed';
          order.status = 'Cancelled';
          await order.save();
          console.log('❌ Order marked as failed:', order._id);
        }
      }
    };

    if (eventHandlers[event]) {
      await eventHandlers[event]();
    } else {
      console.log(`ℹ️ Unhandled event: ${event}`);
    }

    res.status(200).json({ success: true, message: 'Webhook received' });
  } catch (error) {
    console.error('❌ Webhook error:', error);
    res.status(500).json({ success: false, message: 'Webhook processing failed', error: error.message });
  }
};