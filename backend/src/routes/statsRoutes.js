import express from 'express';
import Task from '../models/Task.js';
import Project from '../models/Project.js';
import { authenticate } from '../middleware/auth.js';

const router = express.Router();

router.use(authenticate);

router.get('/', async (req, res) => {
  try {
    const projects = await Project.find({
      $or: [
        { owner_id: req.user.id },
        { team_members: req.user.id },
      ],
    }).select('_id');

    const projectIds = projects.map((project) => project._id);

    const tasks = await Task.find({
      $or: [
        { project_id: { $in: projectIds } },
        { assigned_to: req.user.id },
      ],
    });

    const stats = {
      total_tasks: tasks.length,
      completed_tasks: tasks.filter((task) => task.status === 'COMPLETED').length,
      in_progress_tasks: tasks.filter((task) => task.status === 'IN_PROGRESS').length,
      todo_tasks: tasks.filter((task) => task.status === 'TODO').length,
      overdue_tasks: tasks.filter(
        (task) =>
          task.due_date &&
          new Date(task.due_date) < new Date() &&
          task.status !== 'COMPLETED'
      ).length,
    };

    res.json(stats);
  } catch (err) {
    res.status(500).json({
      error: 'Failed to fetch stats',
      details: err.message,
    });
  }
});

export default router;