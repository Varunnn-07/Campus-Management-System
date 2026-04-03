const { User, Faculty, CourseAssignment, Course } = require('../models');
const { paginate } = require('../utils/helpers');

/**
 * GET /api/faculty
 */
exports.getAll = async (req, res, next) => {
  try {
    const { offset, limit, page, pageSize } = paginate(req.query);
    const where = {};
    if (req.query.department) where.department = req.query.department;

    const { count, rows } = await Faculty.findAndCountAll({
      where,
      include: [{ model: User, as: 'user', attributes: ['id', 'email', 'first_name', 'last_name', 'is_active'] }],
      offset,
      limit,
      order: [['employee_id', 'ASC']],
    });

    res.json({
      faculty: rows,
      pagination: { total: count, page, pageSize, totalPages: Math.ceil(count / pageSize) },
    });
  } catch (error) {
    next(error);
  }
};

/**
 * GET /api/faculty/:id
 */
exports.getById = async (req, res, next) => {
  try {
    const faculty = await Faculty.findByPk(req.params.id, {
      include: [
        { model: User, as: 'user', attributes: ['id', 'email', 'first_name', 'last_name', 'is_active'] },
        {
          model: CourseAssignment, as: 'courseAssignments',
          include: [{ model: Course, as: 'course' }],
        },
      ],
    });
    if (!faculty) return res.status(404).json({ error: 'Faculty not found.' });

    // Faculty can only view own profile unless admin
    if (req.user.role === 'faculty') {
      const ownFac = await Faculty.findOne({ where: { user_id: req.user.id } });
      if (!ownFac || ownFac.id !== faculty.id) {
        return res.status(403).json({ error: 'Access denied.' });
      }
    }

    res.json({ faculty });
  } catch (error) {
    next(error);
  }
};

/**
 * POST /api/faculty  (Admin)
 */
exports.create = async (req, res, next) => {
  try {
    const {
      email, password, first_name, last_name,
      employee_id, department, designation, specialization,
      phone, joining_date, qualification,
    } = req.body;

    if (!password || password.length < 6) {
      return res.status(400).json({ error: 'Password must be at least 6 characters.' });
    }

    const user = await User.create({
      email,
      password,
      role: 'faculty',
      first_name,
      last_name,
    });

    const faculty = await Faculty.create({
      user_id: user.id,
      employee_id,
      department,
      designation,
      specialization,
      phone,
      joining_date,
      qualification,
    });

    res.status(201).json({
      message: 'Faculty created successfully.',
      faculty,
      user: user.toSafeJSON(),
    });
  } catch (error) {
    next(error);
  }
};

/**
 * PUT /api/faculty/:id  (Admin)
 */
exports.update = async (req, res, next) => {
  try {
    const faculty = await Faculty.findByPk(req.params.id, {
      include: [{ model: User, as: 'user' }],
    });
    if (!faculty) return res.status(404).json({ error: 'Faculty not found.' });

    const {
      first_name, last_name, department, designation,
      specialization, phone, qualification,
    } = req.body;

    if (first_name || last_name) {
      await faculty.user.update({
        ...(first_name && { first_name }),
        ...(last_name && { last_name }),
      });
    }

    await faculty.update({
      ...(department && { department }),
      ...(designation && { designation }),
      ...(specialization !== undefined && { specialization }),
      ...(phone !== undefined && { phone }),
      ...(qualification !== undefined && { qualification }),
    });

    res.json({ message: 'Faculty updated.', faculty });
  } catch (error) {
    next(error);
  }
};

/**
 * DELETE /api/faculty/:id  (Admin — soft delete)
 */
exports.remove = async (req, res, next) => {
  try {
    const faculty = await Faculty.findByPk(req.params.id, {
      include: [{ model: User, as: 'user' }],
    });
    if (!faculty) return res.status(404).json({ error: 'Faculty not found.' });

    await faculty.user.update({ is_active: false });
    res.json({ message: 'Faculty deactivated.' });
  } catch (error) {
    next(error);
  }
};
