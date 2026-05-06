import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';

import User from '../models/User.js';
import Team from '../models/Team.js';

const JWT_SECRET =
  process.env.JWT_SECRET ||
  'dev-secret';


// ======================================
// SIGNUP
// ======================================

export const signup = async (
  req,
  res
) => {
  try {
    const {
      name,
      email,
      password,
    } = req.body;

    // Validation
    if (!name || name.trim() === '') {
      return res.status(400).json({
        error: 'Name is required',
      });
    }

    if (!email || email.trim() === '') {
      return res.status(400).json({
        error: 'Email is required',
      });
    }

    if (
      !password ||
      password.length < 6
    ) {
      return res.status(400).json({
        error:
          'Password must be at least 6 characters',
      });
    }

    // Existing user
    const existingUser =
      await User.findOne({
        email: email.toLowerCase(),
      });

    if (existingUser) {
      return res.status(400).json({
        error:
          'Email already exists',
      });
    }

    // Hash password
    const hashedPassword =
      await bcrypt.hash(password, 10);

    // Create user
    const user = await User.create({
      name: name.trim(),

      email:
        email.toLowerCase(),

      password: hashedPassword,
    });

    res.status(201).json({
      success: true,

      message:
        'Account created successfully',

      user: {
        id: user._id,

        name: user.name,

        email: user.email,
      },
    });
  } catch (err) {
    console.error(
      'SIGNUP ERROR:',
      err
    );

    res.status(500).json({
      error: 'Signup failed',
      details: err.message,
    });
  }
};


// ======================================
// LOGIN
// ======================================

export const login = async (
  req,
  res
) => {
  try {
    const { email, password } =
      req.body;

    // Validation
    if (!email || !password) {
      return res.status(400).json({
        error:
          'Email and password are required',
      });
    }

    // Find user
    const user = await User.findOne({
      email: email.toLowerCase(),
    });

    if (!user) {
      return res.status(401).json({
        error:
          'Invalid credentials',
      });
    }

    // Compare password
    const isMatch =
      await bcrypt.compare(
        password,
        user.password
      );

    if (!isMatch) {
      return res.status(401).json({
        error:
          'Invalid credentials',
      });
    }

    // Get admin teams
    const adminTeams =
      await Team.find({
        admin: user._id,
      }).select('_id');

    const isTeamAdmin =
      adminTeams.length > 0;

    // JWT token
    const token = jwt.sign(
      {
        id: user._id,

        name: user.name,

        email: user.email,

        isTeamAdmin,
      },

      JWT_SECRET,

      {
        expiresIn: '1d',
      }
    );

    // Save cookie
    res.cookie('token', token, {
      httpOnly: true,

      sameSite: 'strict',

      secure: false,

      maxAge: 86400000,
    });

    res.status(200).json({
      success: true,

      user: {
        id: user._id,

        name: user.name,

        email: user.email,

        isTeamAdmin,
      },
    });
  } catch (err) {
    console.error(
      'LOGIN ERROR:',
      err
    );

    res.status(500).json({
      error: 'Login failed',
      details: err.message,
    });
  }
};


// ======================================
// LOGOUT
// ======================================

export const logout = (
  req,
  res
) => {
  res.clearCookie('token');

  res.json({
    success: true,
    message:
      'Logged out successfully',
  });
};


// ======================================
// CURRENT USER
// ======================================

export const me = async (
  req,
  res
) => {
  try {
    const token =
      req.cookies?.token;

    if (!token) {
      return res.json({
        user: null,
      });
    }

    const decoded = jwt.verify(
      token,
      JWT_SECRET
    );

    // Refresh admin state
    const adminTeams =
      await Team.find({
        admin: decoded.id,
      }).select('_id');

    const isTeamAdmin =
      adminTeams.length > 0;

    res.json({
      user: {
        id: decoded.id,

        name: decoded.name,

        email: decoded.email,

        isTeamAdmin,
      },
    });
  } catch (err) {
    res.json({
      user: null,
    });
  }
};