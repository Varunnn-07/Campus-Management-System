const { Course, CourseAssignment, Enrollment, Faculty, Student, User } = require('../models');
const { paginate } = require('../utils/helpers');
const { ACADEMIC_YEAR } = require('../utils/constants');

/**
 * GET /api/courses
 */
exports.getAll = async (req, res, next) => {
  try {
    const { offset, limit, page, pageSize } = paginate(req.query);
    const where = {};
    if (req.query.department) where.department = req.query.department;
    if (req.query.semester) where.semester = parseInt(req.query.semester);
    if (req.query.active !== undefined) where.is_active = req.query.active === 'true';

    const { count, rows } = await Course.findAndCountAll({
      where,
      include: [
        {
          model: CourseAssignment, as: 'assignments',
          include: [{
            model: Faculty, as: 'faculty',
            include: [{ model: User, as: 'user', attributes: ['first_name', 'last_name'] }]
          }],
        },
      ],
      offset,
      limit,
      order: [['code', 'ASC']],
    });

    res.json({
      courses: rows,
      pagination: { total: count, page, pageSize, totalPages: Math.ceil(count / pageSize) },
    });
  } catch (error) {
    next(error);
  }
};

/**
 * GET /api/courses/:id
 */
exports.getById = async (req, res, next) => {
  try {
    const course = await Course.findByPk(req.params.id, {
      include: [
        {
          model: CourseAssignment, as: 'assignments',
          include: [{
            model: Faculty, as: 'faculty',
            include: [{ model: User, as: 'user', attributes: ['first_name', 'last_name'] }]
          }],
        },
        {
          model: Enrollment, as: 'enrollments',
          include: [{
            model: Student, as: 'student',
            include: [{ model: User, as: 'user', attributes: ['first_name', 'last_name'] }]
          }],
        },
      ],
    });
    if (!course) return res.status(404).json({ error: 'Course not found.' });
    res.json({ course });
  } catch (error) {
    next(error);
  }
};

/**
 * POST /api/courses  (Admin)
 */
exports.create = async (req, res, next) => {
  try {
    const { code, name, department, semester, credits, description } = req.body;
    const course = await Course.create({ code, name, department, semester, credits, description });
    res.status(201).json({ message: 'Course created.', course });
  } catch (error) {
    next(error);
  }
};

/**
 * PUT /api/courses/:id  (Admin)
 */
exports.update = async (req, res, next) => {
  try {
    const course = await Course.findByPk(req.params.id);
    if (!course) return res.status(404).json({ error: 'Course not found.' });

    const { name, department, semester, credits, description, is_active } = req.body;
    await course.update({
      ...(name && { name }),
      ...(department && { department }),
      ...(semester && { semester }),
      ...(credits && { credits }),
      ...(description !== undefined && { description }),
      ...(is_active !== undefined && { is_active }),
    });

    res.json({ message: 'Course updated.', course });
  } catch (error) {
    next(error);
  }
};

/**
 * DELETE /api/courses/:id  (Admin — soft delete)
 */
exports.remove = async (req, res, next) => {
  try {
    const course = await Course.findByPk(req.params.id);
    if (!course) return res.status(404).json({ error: 'Course not found.' });
    await course.update({ is_active: false });
    res.json({ message: 'Course deactivated.' });
  } catch (error) {
    next(error);
  }
};

/**
 * POST /api/courses/:id/assign  (Admin — assign faculty)
 */
exports.assignFaculty = async (req, res, next) => {
  try {
    const { faculty_id, academic_year } = req.body;
    const course = await Course.findByPk(req.params.id);
    if (!course) return res.status(404).json({ error: 'Course not found.' });

    const faculty = await Faculty.findByPk(faculty_id);
    if (!faculty) return res.status(404).json({ error: 'Faculty not found.' });

    const assignment = await CourseAssignment.create({
      course_id: course.id,
      faculty_id,
      academic_year: academic_year || ACADEMIC_YEAR,
    });

    res.status(201).json({ message: 'Faculty assigned to course.', assignment });
  } catch (error) {
    next(error);
  }
};

/**
 * POST /api/courses/:id/enroll  (Admin — enroll student)
 */
exports.enrollStudent = async (req, res, next) => {
  try {
    const { student_id, academic_year } = req.body;
    const course = await Course.findByPk(req.params.id);
    if (!course) return res.status(404).json({ error: 'Course not found.' });

    const student = await Student.findByPk(student_id);
    if (!student) return res.status(404).json({ error: 'Student not found.' });

    // Check duplicate enrollment
    const existing = await Enrollment.findOne({
      where: { student_id, course_id: course.id, academic_year: academic_year || ACADEMIC_YEAR, status: 'active' },
    });
    if (existing) return res.status(409).json({ error: 'Student already enrolled in this course.' });

    const enrollment = await Enrollment.create({
      student_id,
      course_id: course.id,
      academic_year: academic_year || ACADEMIC_YEAR,
    });

    res.status(201).json({ message: 'Student enrolled.', enrollment });
  } catch (error) {
    next(error);
  }
};

/**
 * GET /api/courses/:id/students
 */
exports.getStudents = async (req, res, next) => {
  try {
    const enrollments = await Enrollment.findAll({
      where: { course_id: req.params.id, status: 'active' },
      include: [{
        model: Student, as: 'student',
        include: [{ model: User, as: 'user', attributes: ['first_name', 'last_name', 'email'] }],
      }],
    });

    res.json({ students: enrollments.map((e) => ({ ...e.student.toJSON(), enrollment_id: e.id })) });
  } catch (error) {
    next(error);
  }
};
