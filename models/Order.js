// models/Order.js
import mongoose from 'mongoose';

const orderSchema = new mongoose.Schema(
  {
    // Customer Information
    customer: {
      name: {
        type: String,
        required: [true, 'Customer name is required'],
        trim: true
      },
      email: {
        type: String,
        required: [true, 'Customer email is required'],
        trim: true,
        lowercase: true
      },
      phone: {
        type: String,
        required: [true, 'Customer phone is required'],
        trim: true
      },
      address: {
        type: String,
        required: [true, 'Customer address is required'],
        trim: true
      }
    },

    // Products in the order
    products: [
      {
        id: {
          type: String,
          required: true
        },
        name: {
          type: String,
          required: true
        },
        category: {
          type: String,
          default: 'General'
        },
        quantity: {
          type: Number,
          required: true,
          min: 1
        },
        price: {
          type: Number,
          required: true,
          min: 0
        }
      }
    ],

    // Order Financial Details
    subtotal: {
      type: Number,
      required: true,
      min: 0
    },
    shipping: {
      type: Number,
      default: 0,
      min: 0
    },
    discount: {
      type: Number,
      default: 0,
      min: 0
    },
    total: {
      type: Number,
      required: true,
      min: 0
    },

    // Payment Information
    paymentMethod: {
      type: String,
      required: [true, 'Payment method is required'],
      enum: ['Direct Bank Transfer', 'Cash on Delivery', 'Online Gateway']
    },
    paymentStatus: {
      type: String,
      enum: ['Pending', 'Paid', 'Failed', 'Refunded'],
      default: 'Paid'
    },

    // ✅ Razorpay Payment IDs (ADD THESE FIELDS)
    razorpayOrderId: {
      type: String,
      default: ''
    },
    razorpayPaymentId: {
      type: String,
      default: ''
    },

    // Order Status
    status: {
      type: String,
      enum: ['Paid', 'Processing', 'Shipped', 'Delivered', 'Cancelled'],
      default: 'Paid'
    },

    // Receipt/Invoice Upload
    receipt: {
      type: String,
      default: null
    },

    // Order Notes
    notes: {
      type: String,
      trim: true,
      default: ''
    },

    // Tracking Information
    trackingNumber: {
      type: String,
      trim: true,
      default: ''
    },

    // Status History
    statusHistory: [
      {
        status: {
          type: String,
          required: true
        },
        updatedAt: {
          type: Date,
          default: Date.now
        },
        updatedBy: {
          type: String,
          default: 'System'
        }
      }
    ]
  },
  {
    timestamps: true, // Adds createdAt and updatedAt fields
    toJSON: { virtuals: true },
    toObject: { virtuals: true }
  }
);

// Virtual field for order date formatting
orderSchema.virtual('date').get(function() {
  return this.createdAt.toISOString().split('T')[0];
});

// Index for better query performance
orderSchema.index({ createdAt: -1 });
orderSchema.index({ status: 1 });
orderSchema.index({ 'customer.email': 1 });

// Pre-save middleware to add status to history
orderSchema.pre('save', function(next) {
  if (this.isNew) {
    this.statusHistory.push({
      status: this.status,
      updatedAt: new Date(),
      updatedBy: 'Customer'
    });
  }
  next();
});

const Order = mongoose.model('Order', orderSchema);

export default Order;