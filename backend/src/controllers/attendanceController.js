const { Attendance, Enrollment, Student, Course, User } = require('../models');

/**
 * POST /api/attendance/mark  (Faculty — batch mark)
 * Body: { course_id, date, records: [{ student_id, status }] }
 */
exports.mark = async (req, res, next) => {
  try {
    const { course_id, date, records } = req.body;

    if (!course_id || !date || !Array.isArray(records) || records.length === 0) {
      return res.status(400).json({ error: 'course_id, date, and records[] are required.' });
    }

    const results = [];
    for (const rec of records) {
      const enrollment = await Enrollment.findOne({
        where: { student_id: rec.student_id, course_id, status: 'active' },
      });
      if (!enrollment) continue;

      // Upsert: update if already marked for that date
      const [att, created] = await Attendance.findOrCreate({
        where: { enrollment_id: enrollment.id, date },
        defaults: { status: rec.status, marked_by: req.user.id },
      });
      if (!created) {
        await att.update({ status: rec.status, marked_by: req.user.id });
      }
      results.push(att);
    }

    res.json({ message: `Attendance marked for ${results.length} students.`, count: results.length });
  } catch (error) {
    next(error);
  }
};

/**
 * GET /api/attendance/course/:courseId?date=YYYY-MM-DD
 */
exports.byCourse = async (req, res, next) => {
  try {
    const where = {};
    if (req.query.date) where.date = req.query.date;

    const enrollments = await Enrollment.findAll({
      where: { course_id: req.params.courseId, status: 'active' },
      include: [
        {
          model: Student, as: 'student',
          include: [{ model: User, as: 'user', attributes: ['first_name', 'last_name'] }],
        },
        {
          model: Attendance, as: 'attendanceRecords',
          where: Object.keys(where).length > 0 ? where : undefined,
          required: false,
        },
      ],
    });

    res.json({ attendance: enrollments });
  } catch (error) {
    next(error);
  }
};

/**
 * GET /api/attendance/student/:studentId
 */
exports.byStudent = async (req, res, next) => {
  try {
    // Students can only view own attendance
    if (req.user.role === 'student') {
      const ownStudent = await Student.findOne({ where: { user_id: req.user.id } });
      if (!ownStudent || ownStudent.id !== parseInt(req.params.studentId)) {
        return res.status(403).json({ error: 'Access denied.' });
      }
    }

    const enrollments = await Enrollment.findAll({
      where: { student_id: req.params.studentId },
      include: [
        { model: Course, as: 'course' },
        { model: Attendance, as: 'attendanceRecords' },
      ],
    });

    // Compute summary per course
    const summary = enrollments.map((enr) => {
      const records = enr.attendanceRecords || [];
      const total = records.length;
      const present = records.filter((a) => a.status === 'present').length;
      const late = records.filter((a) => a.status === 'late').length;
      const absent = records.filter((a) => a.status === 'absent').length;
      const percentage = total > 0 ? Math.round(((present + late) / total) * 100) : 0;
      return {
        course: enr.course,
        total,
        present,
        late,
        absent,
        percentage,
        records,
      };
    });

    res.json({ attendance: summary });
  } catch (error) {
    next(error);
  }
};

/**
 * GET /api/attendance/report?course_id=&month=
 */
exports.report = async (req, res, next) => {
  try {
    const { course_id } = req.query;
    if (!course_id) {
      return res.status(400).json({ error: 'course_id is required.' });
    }

    const enrollments = await Enrollment.findAll({
      where: { course_id, status: 'active' },
      include: [
        {
          model: Student, as: 'student',
          include: [{ model: User, as: 'user', attributes: ['first_name', 'last_name'] }],
        },
        { model: Attendance, as: 'attendanceRecords' },
      ],
    });

    const report = enrollments.map((enr) => {
      const records = enr.attendanceRecords || [];
      const total = records.length;
      const present = records.filter((a) => a.status === 'present').length;
      const late = records.filter((a) => a.status === 'late').length;
      return {
        student: enr.student,
        total,
        present,
        late,
        absent: total - present - late,
        percentage: total > 0 ? Math.round(((present + late) / total) * 100) : 0,
      };
    });

    res.json({ report });
  } catch (error) {
    next(error);
  }
};
