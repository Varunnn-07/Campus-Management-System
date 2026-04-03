const { User, Student, Enrollment, Course, Fee } = require('../models');
const { paginate } = require('../utils/helpers');

/**
 * GET /api/students
 */
exports.getAll = async (req, res, next) => {
  try {
    const { offset, limit, page, pageSize } = paginate(req.query);
    const where = {};
    if (req.query.department) where.department = req.query.department;
    if (req.query.semester) where.semester = parseInt(req.query.semester);

    const { count, rows } = await Student.findAndCountAll({
      where,
      include: [{ model: User, as: 'user', attributes: ['id', 'email', 'first_name', 'last_name', 'is_active'] }],
      offset,
      limit,
      order: [['roll_number', 'ASC']],
    });

    res.json({
      students: rows,
      pagination: { total: count, page, pageSize, totalPages: Math.ceil(count / pageSize) },
    });
  } catch (error) {
    next(error);
  }
};

/**
 * GET /api/students/:id
 */
exports.getById = async (req, res, next) => {
  try {
    const student = await Student.findByPk(req.params.id, {
      include: [
        { model: User, as: 'user', attributes: ['id', 'email', 'first_name', 'last_name', 'is_active'] },
        {
          model: Enrollment, as: 'enrollments',
          include: [{ model: Course, as: 'course' }],
        },
      ],
    });
    if (!student) return res.status(404).json({ error: 'Student not found.' });

    // If student role, only allow viewing own profile
    if (req.user.role === 'student') {
      const ownStudent = await Student.findOne({ where: { user_id: req.user.id } });
      if (!ownStudent || ownStudent.id !== student.id) {
        return res.status(403).json({ error: 'Access denied.' });
      }
    }

    res.json({ student });
  } catch (error) {
    next(error);
  }
};

/**
 * POST /api/students  (Admin)
 */
exports.create = async (req, res, next) => {
  try {
    const {
      email, password, first_name, last_name,
      roll_number, department, semester, admission_date,
      date_of_birth, phone, address, guardian_name, guardian_phone,
    } = req.body;

    if (!password || password.length < 6) {
      return res.status(400).json({ error: 'Password must be at least 6 characters.' });
    }

    // Create user account
    const user = await User.create({
      email,
      password,
      role: 'student',
      first_name,
      last_name,
    });

    // Create student profile
    const student = await Student.create({
      user_id: user.id,
      roll_number,
      department,
      semester,
      admission_date,
      date_of_birth,
      phone,
      address,
      guardian_name,
      guardian_phone,
    });

    res.status(201).json({
      message: 'Student created successfully.',
      student,
      user: user.toSafeJSON(),
    });
  } catch (error) {
    next(error);
  }
};

/**
 * PUT /api/students/:id  (Admin)
 */
exports.update = async (req, res, next) => {
  try {
    const student = await Student.findByPk(req.params.id, {
      include: [{ model: User, as: 'user' }],
    });
    if (!student) return res.status(404).json({ error: 'Student not found.' });

    const {
      first_name, last_name, department, semester,
      phone, address, guardian_name, guardian_phone,
    } = req.body;

    // Update user name if provided
    if (first_name || last_name) {
      await student.user.update({
        ...(first_name && { first_name }),
        ...(last_name && { last_name }),
      });
    }

    // Update student fields
    await student.update({
      ...(department && { department }),
      ...(semester && { semester }),
      ...(phone !== undefined && { phone }),
      ...(address !== undefined && { address }),
      ...(guardian_name !== undefined && { guardian_name }),
      ...(guardian_phone !== undefined && { guardian_phone }),
    });

    res.json({ message: 'Student updated.', student });
  } catch (error) {
    next(error);
  }
};

/**
 * DELETE /api/students/:id  (Admin — soft delete)
 */
exports.remove = async (req, res, next) => {
  try {
    const student = await Student.findByPk(req.params.id, {
      include: [{ model: User, as: 'user' }],
    });
    if (!student) return res.status(404).json({ error: 'Student not found.' });

    await student.user.update({ is_active: false });

    res.json({ message: 'Student deactivated.' });
  } catch (error) {
    next(error);
  }
};
