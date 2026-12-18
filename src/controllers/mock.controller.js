import { MockService } from '../services/mock.service.js';
import { asyncHandler } from '../utils/async-handler.js';
const service = new MockService();
export const mockController = {
  generate: asyncHandler(async (req, res) => res.status(200).json({ status: 'success', persistido: false, data: await service.generate(req.params.resource, req.query.qty) })),
  seed: asyncHandler(async (req, res) => res.status(201).json({ status: 'success', data: await service.seed(req.query.qty) })),
  counts: asyncHandler(async (req, res) => res.status(200).json({ status: 'success', data: await service.counts() }))
};
