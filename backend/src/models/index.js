const sequelize = require('../config/database');
const User = require('./User');
const Student = require('./Student');
const Faculty = require('./Faculty');
const Course = require('./Course');
const CourseAssignment = require('./CourseAssignment');
const Enrollment = require('./Enrollment');
const Attendance = require('./Attendance');
const Exam = require('./Exam');
const Result = require('./Result');
const Fee = require('./Fee');
const Payment = require('./Payment');

// ─── User ↔ Student / Faculty ────────────────────────
User.hasOne(Student, { foreignKey: 'user_id', as: 'studentProfile' });
Student.belongsTo(User, { foreignKey: 'user_id', as: 'user' });

User.hasOne(Faculty, { foreignKey: 'user_id', as: 'facultyProfile' });
Faculty.belongsTo(User, { foreignKey: 'user_id', as: 'user' });

// ─── Course ↔ Faculty (assignments) ──────────────────
Course.hasMany(CourseAssignment, { foreignKey: 'course_id', as: 'assignments' });
CourseAssignment.belongsTo(Course, { foreignKey: 'course_id', as: 'course' });

Faculty.hasMany(CourseAssignment, { foreignKey: 'faculty_id', as: 'courseAssignments' });
CourseAssignment.belongsTo(Faculty, { foreignKey: 'faculty_id', as: 'faculty' });

// ─── Course ↔ Student (enrollments) ──────────────────
Course.hasMany(Enrollment, { foreignKey: 'course_id', as: 'enrollments' });
Enrollment.belongsTo(Course, { foreignKey: 'course_id', as: 'course' });

Student.hasMany(Enrollment, { foreignKey: 'student_id', as: 'enrollments' });
Enrollment.belongsTo(Student, { foreignKey: 'student_id', as: 'student' });

// ─── Enrollment ↔ Attendance ─────────────────────────
Enrollment.hasMany(Attendance, { foreignKey: 'enrollment_id', as: 'attendanceRecords' });
Attendance.belongsTo(Enrollment, { foreignKey: 'enrollment_id', as: 'enrollment' });

// ─── Course ↔ Exams ──────────────────────────────────
Course.hasMany(Exam, { foreignKey: 'course_id', as: 'exams' });
Exam.belongsTo(Course, { foreignKey: 'course_id', as: 'course' });

// ─── Exam ↔ Results ──────────────────────────────────
Exam.hasMany(Result, { foreignKey: 'exam_id', as: 'results' });
Result.belongsTo(Exam, { foreignKey: 'exam_id', as: 'exam' });

Student.hasMany(Result, { foreignKey: 'student_id', as: 'results' });
Result.belongsTo(Student, { foreignKey: 'student_id', as: 'student' });

// ─── Student ↔ Fees ──────────────────────────────────
Student.hasMany(Fee, { foreignKey: 'student_id', as: 'fees' });
Fee.belongsTo(Student, { foreignKey: 'student_id', as: 'student' });

// ─── Fee ↔ Payments ──────────────────────────────────
Fee.hasMany(Payment, { foreignKey: 'fee_id', as: 'payments' });
Payment.belongsTo(Fee, { foreignKey: 'fee_id', as: 'fee' });

// ─── Attendance marked_by → User ─────────────────────
User.hasMany(Attendance, { foreignKey: 'marked_by', as: 'markedAttendance' });
Attendance.belongsTo(User, { foreignKey: 'marked_by', as: 'markedByUser' });

module.exports = {
  sequelize,
  User,
  Student,
  Faculty,
  Course,
  CourseAssignment,
  Enrollment,
  Attendance,
  Exam,
  Result,
  Fee,
  Payment,
};
