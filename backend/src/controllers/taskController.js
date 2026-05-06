import Task from '../models/Task.js';
import Project from '../models/Project.js';
import Team from '../models/Team.js';
import User from '../models/User.js';
import { sendEmail } from '../services/email.js';


// ============================
// GET TASKS
// ============================

export const getTasks = async (req, res) => {
  try {
    // Find teams where user is approved member
    const teams = await Team.find({
      members: {
        $elemMatch: {
          user: req.user.id,
          status: 'APPROVED',
        },
      },
    }).select('_id');

    const teamIds = teams.map((t) => t._id);

    // Find projects of those teams
    const projects = await Project.find({
      team_id: { $in: teamIds },
    }).select('_id');

    const projectIds = projects.map((p) => p._id);

    // Get tasks
    const tasks = await Task.find({
      $or: [
        {
          project_id: {
            $in: projectIds,
          },
        },
        {
          assigned_to: req.user.id,
        },
      ],
    })
      .populate('project_id', 'name')
      .populate('assigned_to', 'name email')
      .populate('assigned_by', 'name email')
      .sort({
        createdAt: -1,
      });

    const formattedTasks = tasks.map((task) => ({
      _id: task._id,

      title: task.title,

      description: task.description || '',

      status: task.status || 'TODO',

      due_date: task.due_date || null,

      reminder_sent: task.reminder_sent || false,

      project_id: task.project_id?._id || null,

      project_name: task.project_id?.name || '',

      assigned_to: task.assigned_to?._id || null,

      assigned_name: task.assigned_to?.name || '',

      assigned_by: task.assigned_by?._id || null,

      assigned_by_name:
        task.assigned_by?.name || '',

      createdAt: task.createdAt,

      updatedAt: task.updatedAt,
    }));

    res.status(200).json(formattedTasks);
  } catch (err) {
    console.error('GET TASKS ERROR:', err);

    res.status(500).json({
      error: 'Failed to fetch tasks',
      details: err.message,
    });
  }
};


// ============================
// CREATE TASK
// ONLY TEAM ADMIN CAN CREATE
// ============================

export const createTask = async (req, res) => {
  try {
    const {
      project_id,
      title,
      description,
      assigned_to,
      due_date,
    } = req.body;

    if (!project_id || project_id.trim() === '') {
      return res.status(400).json({
        error: 'Project is required',
      });
    }

    if (!title || title.trim() === '') {
      return res.status(400).json({
        error: 'Task title is required',
      });
    }

    // Find project
    const project = await Project.findById(
      project_id
    ).populate('team_id');

    if (!project) {
      return res.status(404).json({
        error: 'Project not found',
      });
    }

    // Only team admin can assign tasks
    if (
      project.team_id.admin.toString() !==
      req.user.id
    ) {
      return res.status(403).json({
        error:
          'Only team admin can assign tasks',
      });
    }

    let assignee = null;

    if (assigned_to && assigned_to !== '') {
      assignee = await User.findById(
        assigned_to
      );

      if (!assignee) {
        return res.status(404).json({
          error: 'Assigned user not found',
        });
      }

      // Check if assignee is approved team member
      const approvedMember =
        project.team_id.members.find(
          (member) =>
            member.user.toString() ===
              assigned_to &&
            member.status === 'APPROVED'
        );

      if (!approvedMember) {
        return res.status(403).json({
          error:
            'User is not approved in this team',
        });
      }
    }

    // Create task
    const task = await Task.create({
      project_id,

      title: title.trim(),

      description: description?.trim() || '',

      assigned_to: assignee?._id || null,

      assigned_by: req.user.id,

      due_date:
        due_date && due_date !== ''
          ? new Date(due_date)
          : null,

      status: 'TODO',

      reminder_sent: false,
    });

    // Send mail
    if (assignee) {
      await sendEmail(
        assignee.email,

        `New Task Assigned: ${title}`,

        `Hi ${assignee.name},

You have been assigned a new task.

Task:
${title}

Description:
${description || 'No description'}

Due Date:
${due_date || 'No due date'}

Please log in to your dashboard.`
      );
    }

    const populatedTask =
      await Task.findById(task._id)
        .populate('project_id', 'name')
        .populate(
          'assigned_to',
          'name email'
        )
        .populate(
          'assigned_by',
          'name email'
        );

    res.status(201).json({
      success: true,

      message:
        'Task created successfully',

      task: {
        _id: populatedTask._id,

        title: populatedTask.title,

        description:
          populatedTask.description,

        status: populatedTask.status,

        due_date:
          populatedTask.due_date,

        reminder_sent:
          populatedTask.reminder_sent,

        project_id:
          populatedTask.project_id?._id,

        project_name:
          populatedTask.project_id?.name ||
          '',

        assigned_to:
          populatedTask.assigned_to
            ?._id || null,

        assigned_name:
          populatedTask.assigned_to
            ?.name || '',

        assigned_by:
          populatedTask.assigned_by
            ?._id || null,

        assigned_by_name:
          populatedTask.assigned_by
            ?.name || '',

        createdAt:
          populatedTask.createdAt,

        updatedAt:
          populatedTask.updatedAt,
      },
    });
  } catch (err) {
    console.error('CREATE TASK ERROR:', err);

    res.status(500).json({
      error: 'Failed to create task',
      details: err.message,
    });
  }
};


// ============================
// UPDATE TASK STATUS
// ============================

export const updateTaskStatus = async (
  req,
  res
) => {
  try {
    const { status } = req.body;

    const validStatuses = [
      'TODO',
      'IN_PROGRESS',
      'COMPLETED',
      'APPROVED',
    ];

    if (!validStatuses.includes(status)) {
      return res.status(400).json({
        error: 'Invalid status',
      });
    }

    // Find task
    const task = await Task.findById(
      req.params.id
    );

    if (!task) {
      return res.status(404).json({
        error: 'Task not found',
      });
    }

    // Find project + team
    const project = await Project.findById(
      task.project_id
    ).populate('team_id');

    const isAdmin =
      project.team_id.admin.toString() ===
      req.user.id;

    const isAssignee =
      task.assigned_to?.toString() ===
      req.user.id;

    // ============================
    // MEMBER RULES
    // ============================

    if (!isAdmin) {
      if (!isAssignee) {
        return res.status(403).json({
          error:
            'You can only update your own tasks',
        });
      }

      const allowedTransitions = {
        TODO: ['IN_PROGRESS'],
        IN_PROGRESS: ['COMPLETED'],
        COMPLETED: [],
        APPROVED: [],
      };

      if (
        !allowedTransitions[
          task.status
        ].includes(status)
      ) {
        return res.status(400).json({
          error:
            'Invalid task status transition',
        });
      }
    }

    // ============================
    // ADMIN RULES
    // ============================

    if (isAdmin) {
      const allowedTransitions = {
        TODO: ['IN_PROGRESS'],
        IN_PROGRESS: ['COMPLETED'],
        COMPLETED: ['APPROVED'],
        APPROVED: [],
      };

      if (
        !allowedTransitions[
          task.status
        ].includes(status)
      ) {
        return res.status(400).json({
          error:
            'Invalid task status transition',
        });
      }
    }

    // Update task
    task.status = status;

    await task.save();

    const updatedTask =
      await Task.findById(task._id)
        .populate('project_id', 'name')
        .populate(
          'assigned_to',
          'name email'
        )
        .populate(
          'assigned_by',
          'name email'
        );

    res.status(200).json({
      success: true,

      message:
        'Task status updated successfully',

      task: {
        _id: updatedTask._id,

        title: updatedTask.title,

        description:
          updatedTask.description,

        status: updatedTask.status,

        due_date:
          updatedTask.due_date,

        project_name:
          updatedTask.project_id?.name ||
          '',

        assigned_name:
          updatedTask.assigned_to?.name ||
          '',

        assigned_by_name:
          updatedTask.assigned_by?.name ||
          '',
      },
    });
  } catch (err) {
    console.error(
      'UPDATE TASK ERROR:',
      err
    );

    res.status(500).json({
      error: 'Failed to update task',
      details: err.message,
    });
  }
};