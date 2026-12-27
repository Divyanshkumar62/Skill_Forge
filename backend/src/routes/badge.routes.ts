import express from 'express';
import * as badgeController from '../controllers/badge.controller';
import { protect } from '../middlewares/auth.middleware';

const router = express.Router();

router.get('/', protect, badgeController.getMyBadges);

export default router;
