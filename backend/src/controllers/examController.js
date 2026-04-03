const { Exam, Result, Course, Student, User } = require('../models');
const { calculateGrade, paginate } = require('../utils/helpers');
const { ACADEMIC_YEAR } = require('../utils/constants');

/**
 * GET /api/exams
 */
exports.getAll = async (req, res, next) => {
  try {
    const { offset, limit, page, pageSize } = paginate(req.query);
    const where = {};
    if (req.query.course_id) where.course_id = parseInt(req.query.course_id);
    if (req.query.type) where.type = req.query.type;

    const { count, rows } = await Exam.findAndCountAll({
      where,
      include: [{ model: Course, as: 'course', attributes: ['code', 'name'] }],
      offset,
      limit,
      order: [['date', 'DESC']],
    });

    res.json({
      exams: rows,
      pagination: { total: count, page, pageSize, totalPages: Math.ceil(count / pageSize) },
    });
  } catch (error) {
    next(error);
  }
};

/**
 * POST /api/exams  (Admin, Faculty)
 */
exports.create = async (req, res, next) => {
  try {
    const { course_id, name, type, date, total_marks, academic_year } = req.body;
    const course = await Course.findByPk(course_id);
    if (!course) return res.status(404).json({ error: 'Course not found.' });

    const exam = await Exam.create({
      course_id, name, type, date, total_marks,
      academic_year: academic_year || ACADEMIC_YEAR,
    });

    res.status(201).json({ message: 'Exam created.', exam });
  } catch (error) {
    next(error);
  }
};

/**
 * PUT /api/exams/:id  (Admin, Faculty)
 */
exports.update = async (req, res, next) => {
  try {
    const exam = await Exam.findByPk(req.params.id);
    if (!exam) return res.status(404).json({ error: 'Exam not found.' });

    const { name, type, date, total_marks } = req.body;
    await exam.update({
      ...(name && { name }),
      ...(type && { type }),
      ...(date && { date }),
      ...(total_marks && { total_marks }),
    });

    res.json({ message: 'Exam updated.', exam });
  } catch (error) {
    next(error);
  }
};

/**
 * DELETE /api/exams/:id  (Admin)
 */
exports.remove = async (req, res, next) => {
  try {
    const exam = await Exam.findByPk(req.params.id);
    if (!exam) return res.status(404).json({ error: 'Exam not found.' });
    await Result.destroy({ where: { exam_id: exam.id } });
    await exam.destroy();
    res.json({ message: 'Exam and results deleted.' });
  } catch (error) {
    next(error);
  }
};

/**
 * POST /api/exams/:id/results  (Faculty — batch)
 * Body: { results: [{ student_id, marks_obtained }] }
 */
exports.submitResults = async (req, res, next) => {
  try {
    const exam = await Exam.findByPk(req.params.id);
    if (!exam) return res.status(404).json({ error: 'Exam not found.' });

    const { results } = req.body;
    if (!Array.isArray(results) || results.length === 0) {
      return res.status(400).json({ error: 'results[] array is required.' });
    }

    const saved = [];
    for (const r of results) {
      const grade = calculateGrade(r.marks_obtained, exam.total_marks);
      const [result, created] = await Result.findOrCreate({
        where: { exam_id: exam.id, student_id: r.student_id },
        defaults: { marks_obtained: r.marks_obtained, grade, remarks: r.remarks || '' },
      });
      if (!created) {
        await result.update({ marks_obtained: r.marks_obtained, grade, remarks: r.remarks || '' });
      }
      saved.push(result);
    }

    res.json({ message: `Results submitted for ${saved.length} students.`, count: saved.length });
  } catch (error) {
    next(error);
  }
};

/**
 * GET /api/exams/:id/results
 */
exports.getResults = async (req, res, next) => {
  try {
    const exam = await Exam.findByPk(req.params.id, {
      include: [{ model: Course, as: 'course' }],
    });
    if (!exam) return res.status(404).json({ error: 'Exam not found.' });

    const results = await Result.findAll({
      where: { exam_id: exam.id },
      include: [{
        model: Student, as: 'student',
        include: [{ model: User, as: 'user', attributes: ['first_name', 'last_name'] }],
      }],
      order: [['marks_obtained', 'DESC']],
    });

    res.json({ exam, results });
  } catch (error) {
    next(error);
  }
};

/**
 * GET /api/exams/student/:studentId
 */
exports.getStudentResults = async (req, res, next) => {
  try {
    // Students can only view own results
    if (req.user.role === 'student') {
      const ownStudent = await Student.findOne({ where: { user_id: req.user.id } });
      if (!ownStudent || ownStudent.id !== parseInt(req.params.studentId)) {
        return res.status(403).json({ error: 'Access denied.' });
      }
    }

    const results = await Result.findAll({
      where: { student_id: req.params.studentId },
      include: [{
        model: Exam, as: 'exam',
        include: [{ model: Course, as: 'course', attributes: ['code', 'name'] }],
      }],
      order: [[{ model: Exam, as: 'exam' }, 'date', 'DESC']],
    });

    res.json({ results });
  } catch (error) {
    next(error);
  }
};
