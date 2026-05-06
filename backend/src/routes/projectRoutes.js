import express from 'express';
import * as projectController from '../controllers/projectController.js';
import { authenticate } from '../middleware/auth.js';

const router = express.Router();

router.use(authenticate);

router.get('/', projectController.getProjects);
router.post('/', projectController.createProject);

export default router;