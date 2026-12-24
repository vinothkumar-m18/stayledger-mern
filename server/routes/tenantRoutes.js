import express from 'express';
import { getTenants, createTenant, vacateTenant} from '../controllers/tenantCtrl.js';
import {protect} from '../middlewares/authMiddleware.js';

const router = express.Router();

router.use(protect);
router.get('/', getTenants);
router.post('/', createTenant);
router.patch('/:id/vacate', vacateTenant);

export default router;
