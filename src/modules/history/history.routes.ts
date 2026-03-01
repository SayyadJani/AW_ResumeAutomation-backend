import express from 'express';
import { getHistory } from './history.controller';
import { protect } from '../../middleware/auth.middleware';

const router = express.Router();

router.get('/', protect, getHistory);

export default router;
