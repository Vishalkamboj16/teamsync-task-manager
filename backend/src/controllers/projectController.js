import Project from '../models/Project.js';
import Team from '../models/Team.js';


// ======================================
// GET PROJECTS
// ======================================

export const getProjects = async (
  req,
  res
) => {
  try {
    // Get all approved teams
    const teams = await Team.find({
      members: {
        $elemMatch: {
          user: req.user.id,
          status: 'APPROVED',
        },
      },
    }).select('_id');

    const teamIds = teams.map(
      (team) => team._id
    );

    // Get projects of those teams
    const projects = await Project.find({
      team_id: {
        $in: teamIds,
      },
    })
      .populate(
        'owner_id',
        'name email'
      )
      .populate(
        'team_id',
        'name admin'
      )
      .sort({
        createdAt: -1,
      });

    res.status(200).json(projects);
  } catch (err) {
    console.error(
      'GET PROJECTS ERROR:',
      err
    );

    res.status(500).json({
      error:
        'Failed to fetch projects',
      details: err.message,
    });
  }
};


// ======================================
// CREATE PROJECT
// ONLY TEAM ADMIN
// ======================================

export const createProject =
  async (req, res) => {
    try {
      const {
        name,
        description,
        team_id,
      } = req.body;

      // Validation
      if (!name || name.trim() === '') {
        return res.status(400).json({
          error:
            'Project name is required',
        });
      }

      if (!team_id) {
        return res.status(400).json({
          error: 'Team is required',
        });
      }

      // Find team
      const team =
        await Team.findById(team_id);

      if (!team) {
        return res.status(404).json({
          error: 'Team not found',
        });
      }

      // Only team admin can create projects
      if (
        team.admin.toString() !==
        req.user.id
      ) {
        return res.status(403).json({
          error:
            'Only team admin can create projects',
        });
      }

      // Create project
      const project =
        await Project.create({
          name: name.trim(),

          description:
            description?.trim() || '',

          team_id,

          owner_id: req.user.id,
        });

      console.log(
        'PROJECT CREATED:',
        project
      );

      // Populate data
      const populatedProject =
        await Project.findById(
          project._id
        )
          .populate(
            'owner_id',
            'name email'
          )
          .populate(
            'team_id',
            'name admin'
          );

      res.status(201).json({
        success: true,

        message:
          'Project created successfully',

        project: populatedProject,
      });
    } catch (err) {
      console.error(
        'CREATE PROJECT ERROR:',
        err
      );

      res.status(500).json({
        error:
          'Failed to create project',
        details: err.message,
      });
    }
  };