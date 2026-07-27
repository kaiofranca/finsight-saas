import express from 'express';
import { uploadMiddleware } from '../middlewares/uploadMiddleware.js';
import { handleFileUpload, getStatements } from '../controllers/upload.controller.js';
import { getStatementAnalyticsController } from '../controllers/dashboard.controller.js';
import { authMiddleware } from '../middlewares/authMiddleware.js'; 

const router = express.Router();

router.post('/upload', authMiddleware, uploadMiddleware.single('file'), handleFileUpload);
router.get('/', authMiddleware, getStatements);
router.get('/:id/analytics', authMiddleware, getStatementAnalyticsController);

export default router;
