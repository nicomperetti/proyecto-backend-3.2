import { ProductService } from '../services/product.service.js';
import { asyncHandler } from '../utils/async-handler.js';

const service = new ProductService();

export const productController = {
  getAll: asyncHandler(async (req, res) => res.status(200).json({ status: 'success', data: await service.getAll(req.query) })),
  getById: asyncHandler(async (req, res) => res.status(200).json({ status: 'success', data: await service.getById(req.params.id) })),
  create: asyncHandler(async (req, res) => res.status(201).json({ status: 'success', data: await service.create(req.body) })),
  update: asyncHandler(async (req, res) => res.status(200).json({ status: 'success', data: await service.update(req.params.id, req.body) })),
  delete: asyncHandler(async (req, res) => res.status(200).json({ status: 'success', data: await service.delete(req.params.id) }))
};
