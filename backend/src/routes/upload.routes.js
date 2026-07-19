import express from 'express';
import { uploadMiddleware } from '../middlewares/uploadMiddleware.js';
import { handleFileUpload } from '../controllers/upload.controller.js';
import { authMiddleware } from '../middlewares/authMiddleware.js'; 

const router = express.Router();

// A rota exige token JWT e utiliza o multer configurado para receber 1 arquivo
router.post('/upload', authMiddleware, uploadMiddleware.single('file'), handleFileUpload);

export default router;
