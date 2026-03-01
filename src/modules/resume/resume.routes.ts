import express from 'express';
import { uploadResume } from './resume.controller';
import { protect } from '../../middleware/auth.middleware';
import upload from '../../middleware/upload.middleware';

const router = express.Router();

router.post('/upload', protect, upload.single('resume'), uploadResume);

export default router;
