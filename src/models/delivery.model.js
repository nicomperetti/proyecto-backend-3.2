import mongoose from 'mongoose';
import { DELIVERY_STATUS } from '../constants/index.js';
const deliverySchema = new mongoose.Schema({
  order: { type: mongoose.Schema.Types.ObjectId, ref: 'Order', required: true, unique: true },
  courier: { type: mongoose.Schema.Types.ObjectId, ref: 'User', default: null },
  trackingCode: { type: String, required: true, unique: true, trim: true },
  status: { type: String, enum: Object.values(DELIVERY_STATUS), default: DELIVERY_STATUS.PENDING },
  estimatedDeliveryAt: { type: Date, required: true }, deliveredAt: { type: Date, default: null }
}, { timestamps: true, versionKey: false });
export const Delivery = mongoose.model('Delivery', deliverySchema);
