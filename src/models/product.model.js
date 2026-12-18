import mongoose from 'mongoose';
import { PRODUCT_STATUS } from '../constants/index.js';

const productSchema = new mongoose.Schema({
  name: { type: String, required: true, trim: true, maxlength: 120 },
  description: { type: String, trim: true, default: '', maxlength: 1000 },
  price: { type: Number, required: true, min: 0 },
  stock: { type: Number, required: true, min: 0, default: 0 },
  status: {
    type: String,
    enum: Object.values(PRODUCT_STATUS),
    default: PRODUCT_STATUS.OUT_OF_STOCK
  },
  isActive: { type: Boolean, default: true }
}, { timestamps: true, versionKey: false });

productSchema.index({ name: 'text', description: 'text' });

export const Product = mongoose.model('Product', productSchema);
