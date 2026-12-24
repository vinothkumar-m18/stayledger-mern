import express from 'express';
import {getRooms, createRoom} from '../controllers/roomCtrl.js';
import {protect} from '../middlewares/authMiddleware.js';
const router = express.Router();

router.use(protect);
router.get('/', getRooms);
router.post('/', createRoom);

export default router;