import mongoose from 'mongoose';

const cartItemSchema = new mongoose.Schema({
  product: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Product',
    required: true
  },
  quantity: {
    type: Number,
    required: true,
    default: 1,
    min: [1, 'Quantity must be at least 1']
  },
  price: {
    type: Number,
    required: true
  }
}, { timestamps: true });

const cartSchema = new mongoose.Schema({
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
    unique: true
  },
  items: [cartItemSchema],
  coupon: {
    code: {
      type: String,
      default: null
    },
    discount: {
      type: Number,
      default: 0
    }
  }
}, { timestamps: true });

// Pre-save middleware to update price from product if not provided
cartSchema.pre('save', async function(next) {
  for (const item of this.items) {
    if (!item.price) {
      const product = await mongoose.model('Product').findById(item.product);
      if (product) {
        item.price = product.price;
      }
    }
  }
  next();
});

// Calculate total price
cartSchema.virtual('totalPrice').get(function() {
  return this.items.reduce((total, item) => total + item.price * item.quantity, 0);
});

// Calculate total items
cartSchema.virtual('totalItems').get(function() {
  return this.items.reduce((total, item) => total + item.quantity, 0);
});

// Calculate discounted price
cartSchema.virtual('discountedPrice').get(function() {
  const total = this.totalPrice;
  const discount = this.coupon.discount || 0;
  return total - (total * discount / 100);
});

export default mongoose.model('Cart', cartSchema);