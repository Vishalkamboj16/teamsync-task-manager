import express from 'express';
import User from '../models/User.js';
import { authenticate } from '../middleware/auth.js';

const router = express.Router();

router.use(authenticate);

router.get('/', async (req, res) => {
  try {
    const users = await User.find({}, 'name email role').sort({ createdAt: -1 });

    res.json(
      users.map((user) => ({
        id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
      }))
    );
  } catch (err) {
    res.status(500).json({
      error: 'Failed to fetch users',
      details: err.message,
    });
  }
});

export default router;