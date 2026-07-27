import express from 'express';
import { getDashboardSummaryController } from '../controllers/dashboard.controller.js';
import { authMiddleware } from '../middlewares/authMiddleware.js';

const router = express.Router();

router.get('/summary', authMiddleware, getDashboardSummaryController);

export default router;
