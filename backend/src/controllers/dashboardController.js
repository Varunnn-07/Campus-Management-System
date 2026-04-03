const { Op } = require('sequelize');
const { User, Student, Faculty, Course, CourseAssignment, Enrollment, Attendance, Exam, Result, Fee, Payment } = require('../models');

/**
 * GET /api/dashboard/stats  (role-specific)
 */
exports.getStats = async (req, res, next) => {
  try {
    const { role } = req.user;
    const stats = {};

    if (role === 'admin') {
      stats.totalStudents = await Student.count();
      stats.totalFaculty = await Faculty.count();
      stats.totalCourses = await Course.count({ where: { is_active: true } });
      stats.activeEnrollments = await Enrollment.count({ where: { status: 'active' } });
      stats.totalExams = await Exam.count();

      // Fee summary
      const fees = await Fee.findAll({ include: [{ model: Payment, as: 'payments' }] });
      let totalDue = 0, totalPaid = 0;
      fees.forEach((f) => {
        totalDue += f.total_amount;
        f.payments.forEach((p) => { totalPaid += p.amount; });
      });
      stats.feeSummary = { totalDue, totalPaid, outstanding: totalDue - totalPaid };
      stats.pendingFees = fees.filter((f) => f.status === 'pending' || f.status === 'partial').length;

    } else if (role === 'faculty') {
      const faculty = await Faculty.findOne({ where: { user_id: req.user.id } });
      if (faculty) {

        const assignments = await CourseAssignment.findAll({ where: { faculty_id: faculty.id } });
        const courseIds = assignments.map((a) => a.course_id);
        stats.assignedCourses = courseIds.length;
        stats.totalStudents = await Enrollment.count({
          where: { course_id: courseIds, status: 'active' },
        });
        stats.totalExams = await Exam.count({ where: { course_id: courseIds } });
      }

    } else if (role === 'student') {
      const student = await Student.findOne({ where: { user_id: req.user.id } });
      if (student) {
        const enrollments = await Enrollment.findAll({
          where: { student_id: student.id, status: 'active' },
        });
        stats.enrolledCourses = enrollments.length;

        // Attendance percentage across all courses
        const enrollmentIds = enrollments.map((e) => e.id);
        const allAtt = await Attendance.findAll({
          where: { enrollment_id: enrollmentIds },
        });
        const totalClasses = allAtt.length;
        const presentClasses = allAtt.filter((a) => a.status === 'present' || a.status === 'late').length;
        stats.attendancePercentage = totalClasses > 0 ? Math.round((presentClasses / totalClasses) * 100) : 100;

        // Results count
        stats.totalResults = await Result.count({ where: { student_id: student.id } });

        // Fee balance
        const fees = await Fee.findAll({
          where: { student_id: student.id },
          include: [{ model: Payment, as: 'payments' }],
        });
        let due = 0, paid = 0;
        fees.forEach((f) => {
          due += f.total_amount;
          f.payments.forEach((p) => { paid += p.amount; });
        });
        stats.feeBalance = due - paid;
      }
    }

    res.json({ role, stats });
  } catch (error) {
    next(error);
  }
};

/**
 * GET /api/dashboard/recent
 */
exports.getRecent = async (req, res, next) => {
  try {
    const recent = {};

    recent.latestStudents = await Student.findAll({
      include: [{ model: User, as: 'user', attributes: ['first_name', 'last_name', 'email'] }],
      order: [['created_at', 'DESC']],
      limit: 5,
    });

    recent.upcomingExams = await Exam.findAll({
      where: { date: { [Op.gte]: new Date() } },
      include: [{ model: Course, as: 'course', attributes: ['code', 'name'] }],
      order: [['date', 'ASC']],
      limit: 5,
    });

    recent.recentPayments = await Payment.findAll({
      include: [{
        model: Fee, as: 'fee',
        include: [{
          model: Student, as: 'student',
          include: [{ model: User, as: 'user', attributes: ['first_name', 'last_name'] }],
        }],
      }],
      order: [['payment_date', 'DESC']],
      limit: 5,
    });

    res.json({ recent });
  } catch (error) {
    next(error);
  }
};
