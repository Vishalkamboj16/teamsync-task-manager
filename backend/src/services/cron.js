import cron from 'node-cron';
import Task from '../models/Task.js';
import User from '../models/User.js';
import { sendEmail } from './email.js';

export const initCronJobs = () => {
  cron.schedule('0 * * * *', async () => {
    try {
      console.log('🕒 Running task reminder check...');

      const now = new Date();
      const next24Hours = new Date(now.getTime() + 24 * 60 * 60 * 1000);

      const tasksDueSoon = await Task.find({
        status: { $ne: 'COMPLETED' },
        due_date: { $ne: null, $gt: now, $lte: next24Hours },
        reminder_sent: false,
        assigned_to: { $ne: null },
      });

      for (const task of tasksDueSoon) {
        const assignee = await User.findById(task.assigned_to);

        if (assignee) {
          sendEmail(
            assignee.email,
            `Reminder: Task "${task.title}" is due in 24 hours`,
            `Hi ${assignee.name},\n\nThis is a reminder that your task "${task.title}" is due on ${task.due_date}. Please check your dashboard for details.`
          );

          task.reminder_sent = true;
          await task.save();
        }
      }
    } catch (err) {
      console.error('❌ Cron job failed:', err.message);
    }
  });
};