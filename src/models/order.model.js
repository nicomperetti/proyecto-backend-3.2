import mongoose from 'mongoose';
import { ORDER_STATUS, ORDER_PRIORITY } from '../constants/index.js';
const orderSchema = new mongoose.Schema({
  customer: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  courier: { type: mongoose.Schema.Types.ObjectId, ref: 'User', default: null },
  items: [{ product: { type: mongoose.Schema.Types.ObjectId, ref: 'Product', default: null }, name: { type: String, required: true, trim: true }, quantity: { type: Number, required: true, min: 1 }, unitPrice: { type: Number, required: true, min: 0 } }],
  total: { type: Number, required: true, min: 0 },
  status: { type: String, enum: Object.values(ORDER_STATUS), default: ORDER_STATUS.PENDING },
  priority: { type: String, enum: Object.values(ORDER_PRIORITY), default: ORDER_PRIORITY.NORMAL },
  deliveryAddress: { type: String, required: true, trim: true }
}, { timestamps: true, versionKey: false });
export const Order = mongoose.model('Order', orderSchema);
