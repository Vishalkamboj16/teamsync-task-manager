import Team from '../models/Team.js';

export const createTeam = async (req, res) => {
  try {
    const team = await Team.create({
      name: req.body.name,
      admin: req.user.id,
      members: [
        {
          user: req.user.id,
          status: 'APPROVED',
        },
      ],
    });

    res.status(201).json(team);
  } catch (err) {
    res.status(500).json({
      error: err.message,
    });
  }
};

export const requestJoinTeam = async (req, res) => {
  try {
    const team = await Team.findById(req.params.teamId);

    team.members.push({
      user: req.user.id,
      status: 'PENDING',
    });

    await team.save();

    res.json({
      success: true,
      message: 'Join request sent',
    });
  } catch (err) {
    res.status(500).json({
      error: err.message,
    });
  }
};

export const approveMember = async (req, res) => {
  try {
    const team = await Team.findById(req.params.teamId);

    if (team.admin.toString() !== req.user.id) {
      return res.status(403).json({
        error: 'Only admin can approve',
      });
    }

    const member = team.members.find(
      (m) =>
        m.user.toString() === req.params.userId
    );

    if (!member) {
      return res.status(404).json({
        error: 'Member not found',
      });
    }

    member.status = 'APPROVED';

    await team.save();

    res.json({
      success: true,
    });
  } catch (err) {
    res.status(500).json({
      error: err.message,
    });
  }
};

export const getTeams = async (req, res) => {
  try {
    const teams = await Team.find({
      'members.user': req.user.id,
    })
      .populate('admin', 'name email')
      .populate('members.user', 'name email');

    res.json(teams);
  } catch (err) {
    res.status(500).json({
      error: err.message,
    });
  }
};