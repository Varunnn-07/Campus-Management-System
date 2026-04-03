const jwt = require('jsonwebtoken');
const { jwtSecret, jwtExpiresIn, VALID_ROLES } = require('../config/auth');
const { User, Student, Faculty } = require('../models');

/**
 * POST /api/auth/register  (Admin only)
 */
exports.register = async (req, res, next) => {
  try {
    const { email, password, role, first_name, last_name } = req.body;

    if (!VALID_ROLES.includes(role)) {
      return res.status(400).json({ error: `Invalid role. Must be one of: ${VALID_ROLES.join(', ')}` });
    }

    if (!password || password.length < 6) {
      return res.status(400).json({ error: 'Password must be at least 6 characters.' });
    }

    const existing = await User.findOne({ where: { email } });
    if (existing) {
      return res.status(409).json({ error: 'Email already registered.' });
    }

    const user = await User.create({ email, password, role, first_name, last_name });

    res.status(201).json({
      message: 'User registered successfully.',
      user: user.toSafeJSON(),
    });
  } catch (error) {
    next(error);
  }
};

/**
 * POST /api/auth/login  (Public)
 */
exports.login = async (req, res, next) => {
  try {
    const { email, password } = req.body;

    const user = await User.findOne({ where: { email } });
    if (!user || !user.is_active) {
      return res.status(401).json({ error: 'Invalid email or password.' });
    }

    const isMatch = await user.comparePassword(password);
    if (!isMatch) {
      return res.status(401).json({ error: 'Invalid email or password.' });
    }

    const token = jwt.sign(
      { id: user.id, email: user.email, role: user.role },
      jwtSecret,
      { expiresIn: jwtExpiresIn }
    );

    // Fetch profile info
    let profile = null;
    if (user.role === 'student') {
      profile = await Student.findOne({ where: { user_id: user.id } });
    } else if (user.role === 'faculty') {
      profile = await Faculty.findOne({ where: { user_id: user.id } });
    }

    res.json({
      message: 'Login successful.',
      token,
      user: user.toSafeJSON(),
      profile,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * GET /api/auth/me  (Authenticated)
 */
exports.getMe = async (req, res, next) => {
  try {
    const user = await User.findByPk(req.user.id, {
      include: [
        { model: Student, as: 'studentProfile' },
        { model: Faculty, as: 'facultyProfile' },
      ],
    });

    res.json({ user: user.toSafeJSON(), profile: user.studentProfile || user.facultyProfile });
  } catch (error) {
    next(error);
  }
};

/**
 * PUT /api/auth/password  (Authenticated)
 */
exports.changePassword = async (req, res, next) => {
  try {
    const { current_password, new_password } = req.body;

    if (!new_password || new_password.length < 6) {
      return res.status(400).json({ error: 'New password must be at least 6 characters.' });
    }

    const user = await User.findByPk(req.user.id);
    const isMatch = await user.comparePassword(current_password);
    if (!isMatch) {
      return res.status(401).json({ error: 'Current password is incorrect.' });
    }

    user.password = new_password;
    await user.save();

    res.json({ message: 'Password changed successfully.' });
  } catch (error) {
    next(error);
  }
};
