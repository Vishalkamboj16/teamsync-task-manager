import express from 'express';
import {
  createTeam,
  requestJoinTeam,
  approveMember,
  getTeams,
} from '../controllers/teamController.js';

import { authenticate } from '../middleware/auth.js';

const router = express.Router();

router.use(authenticate);

router.post('/', createTeam);

router.post('/:teamId/join', requestJoinTeam);

router.patch('/:teamId/approve/:userId', approveMember);

router.get('/', getTeams);

export default router;