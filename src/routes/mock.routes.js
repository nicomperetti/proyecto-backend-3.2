import { Router } from 'express';
import { mockController } from '../controllers/mock.controller.js';
const router = Router();
router.get('/counts', mockController.counts);
router.post('/seed', mockController.seed);
router.get('/:resource', mockController.generate);
export default router;
