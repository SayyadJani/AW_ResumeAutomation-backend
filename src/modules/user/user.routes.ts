import express from 'express';
import { getUserProfile, updateUserProfile } from './user.controller';
import { protect } from '../../middleware/auth.middleware';

const router = express.Router();

router.route('/profile')
    .get(protect, getUserProfile)
    .patch(protect, updateUserProfile);

export default router;
