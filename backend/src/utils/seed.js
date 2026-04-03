/**
 * Database seeder — creates demo data for the CMS.
 * Run: npm run seed
 */
require('dotenv').config({ path: require('path').join(__dirname, '..', '..', '.env') });

const {
  sequelize, User, Student, Faculty, Course,
  CourseAssignment, Enrollment, Attendance, Exam, Result, Fee, Payment,
} = require('../models');
const { calculateGrade, generateReceiptNumber } = require('./helpers');
const { ACADEMIC_YEAR } = require('./constants');

async function seed() {
  console.log('🌱 Seeding database...');
  await sequelize.sync({ force: true });

  // ── Admin ─────────────────────────────────────────
  const admin = await User.create({
    email: 'admin@deccancampus.in',
    password: 'admin123',
    role: 'admin',
    first_name: 'Akhil',
    last_name: 'Reddy',
  });
  console.log('  ✅ Admin created (admin@deccancampus.in / admin123)');

  // ── Faculty ───────────────────────────────────────
  const facultyData = [
    { email: 'srinivas.reddy@deccancampus.in', password: 'faculty123', first_name: 'Srinivas', last_name: 'Reddy', employee_id: 'FAC001', department: 'Computer Science and Engineering', designation: 'Professor', specialization: 'Artificial Intelligence', joining_date: '2018-06-15', qualification: 'Ph.D. Computer Science' },
    { email: 'lakshmi.priya@deccancampus.in', password: 'faculty123', first_name: 'Lakshmi', last_name: 'Priya', employee_id: 'FAC002', department: 'Mathematics', designation: 'Associate Professor', specialization: 'Applied Mathematics', joining_date: '2019-08-20', qualification: 'Ph.D. Mathematics' },
    { email: 'anvesh.varma@deccancampus.in', password: 'faculty123', first_name: 'Anvesh', last_name: 'Varma', employee_id: 'FAC003', department: 'Physics', designation: 'Assistant Professor', specialization: 'Quantum Physics', joining_date: '2021-01-10', qualification: 'Ph.D. Physics' },
  ];

  const facultyProfiles = [];
  for (const fd of facultyData) {
    const user = await User.create({ email: fd.email, password: fd.password, role: 'faculty', first_name: fd.first_name, last_name: fd.last_name });
    const fac = await Faculty.create({ user_id: user.id, employee_id: fd.employee_id, department: fd.department, designation: fd.designation, specialization: fd.specialization, joining_date: fd.joining_date, qualification: fd.qualification, phone: '+91-90000' + (100 + facultyProfiles.length) });
    facultyProfiles.push(fac);
  }
  console.log('  ✅ 3 Faculty created');

  // ── Students ──────────────────────────────────────
  const studentData = [
    { email: 'sai.charan@deccancampus.in', first_name: 'Sai', last_name: 'Charan', roll: 'CSE26001', dept: 'Computer Science and Engineering', sem: 3 },
    { email: 'keerthi.naidu@deccancampus.in', first_name: 'Keerthi', last_name: 'Naidu', roll: 'CSE26002', dept: 'Computer Science and Engineering', sem: 3 },
    { email: 'tejaswini.goud@deccancampus.in', first_name: 'Tejaswini', last_name: 'Goud', roll: 'CSE26003', dept: 'Computer Science and Engineering', sem: 5 },
    { email: 'vamsi.krishna@deccancampus.in', first_name: 'Vamsi', last_name: 'Krishna', roll: 'MAT26001', dept: 'Mathematics', sem: 3 },
    { email: 'madhavi.reddy@deccancampus.in', first_name: 'Madhavi', last_name: 'Reddy', roll: 'MAT26002', dept: 'Mathematics', sem: 1 },
    { email: 'abhinay.kumar@deccancampus.in', first_name: 'Abhinay', last_name: 'Kumar', roll: 'PHY26001', dept: 'Physics', sem: 3 },
    { email: 'harika.patnam@deccancampus.in', first_name: 'Harika', last_name: 'Patnam', roll: 'PHY26002', dept: 'Physics', sem: 5 },
    { email: 'rohith.yadav@deccancampus.in', first_name: 'Rohith', last_name: 'Yadav', roll: 'EEE26001', dept: 'Electrical and Electronics Engineering', sem: 1 },
    { email: 'sravani.devi@deccancampus.in', first_name: 'Sravani', last_name: 'Devi', roll: 'EEE26002', dept: 'Electrical and Electronics Engineering', sem: 3 },
    { email: 'nikhil.reddy@deccancampus.in', first_name: 'Nikhil', last_name: 'Reddy', roll: 'CSE26004', dept: 'Computer Science and Engineering', sem: 1 },
  ];

  const studentProfiles = [];
  for (let i = 0; i < studentData.length; i++) {
    const sd = studentData[i];
    const user = await User.create({ email: sd.email, password: 'student123', role: 'student', first_name: sd.first_name, last_name: sd.last_name });
    const birthYear = 2003 + i;
    const stu = await Student.create({
      user_id: user.id, roll_number: sd.roll, department: sd.dept, semester: sd.sem,
      admission_date: '2026-07-01', date_of_birth: `${birthYear}-${String((i % 9) + 1).padStart(2, '0')}-${String(10 + i).padStart(2, '0')}`,
      phone: `+91-9100${String(i).padStart(4, '0')}`, guardian_name: `${sd.first_name} Parent`, guardian_phone: `+91-9200${String(i).padStart(4, '0')}`,
    });
    studentProfiles.push(stu);
  }
  console.log('  ✅ 10 Students created');

  // ── Courses ───────────────────────────────────────
  const courseData = [
    { code: 'CSE101', name: 'Programming Fundamentals', department: 'Computer Science and Engineering', semester: 1, credits: 4, description: 'Fundamentals of programming using Python and JavaScript.' },
    { code: 'CSE201', name: 'Data Structures and Algorithms', department: 'Computer Science and Engineering', semester: 3, credits: 4, description: 'Arrays, linked lists, trees, graphs, sorting, and searching.' },
    { code: 'CSE301', name: 'Database Management Systems', department: 'Computer Science and Engineering', semester: 5, credits: 3, description: 'Relational databases, SQL, normalization, and transactions.' },
    { code: 'MA101', name: 'Calculus I', department: 'Mathematics', semester: 1, credits: 3, description: 'Limits, derivatives, integrals, and applications.' },
    { code: 'MA201', name: 'Linear Algebra', department: 'Mathematics', semester: 3, credits: 3, description: 'Vectors, matrices, eigenvalues, and linear transformations.' },
    { code: 'PH101', name: 'Classical Mechanics', department: 'Physics', semester: 1, credits: 3, description: 'Newton\'s laws, energy, momentum, and oscillations.' },
    { code: 'PH201', name: 'Electromagnetism', department: 'Physics', semester: 3, credits: 4, description: 'Electric fields, magnetic fields, Maxwell\'s equations.' },
    { code: 'EEE101', name: 'Circuit Analysis', department: 'Electrical and Electronics Engineering', semester: 1, credits: 3, description: 'Ohm\'s law, Kirchhoff\'s laws, AC/DC circuits.' },
  ];

  const courses = [];
  for (const cd of courseData) {
    const course = await Course.create(cd);
    courses.push(course);
  }
  console.log('  ✅ 8 Courses created');

  // ── Course Assignments (Faculty → Course) ─────────
  await CourseAssignment.bulkCreate([
    { course_id: courses[0].id, faculty_id: facultyProfiles[0].id, academic_year: ACADEMIC_YEAR },
    { course_id: courses[1].id, faculty_id: facultyProfiles[0].id, academic_year: ACADEMIC_YEAR },
    { course_id: courses[2].id, faculty_id: facultyProfiles[0].id, academic_year: ACADEMIC_YEAR },
    { course_id: courses[3].id, faculty_id: facultyProfiles[1].id, academic_year: ACADEMIC_YEAR },
    { course_id: courses[4].id, faculty_id: facultyProfiles[1].id, academic_year: ACADEMIC_YEAR },
    { course_id: courses[5].id, faculty_id: facultyProfiles[2].id, academic_year: ACADEMIC_YEAR },
    { course_id: courses[6].id, faculty_id: facultyProfiles[2].id, academic_year: ACADEMIC_YEAR },
    { course_id: courses[7].id, faculty_id: facultyProfiles[2].id, academic_year: ACADEMIC_YEAR },
  ]);
  console.log('  ✅ Faculty assigned to courses');

  // ── Enrollments ───────────────────────────────────
  const enrollmentPairs = [
    [0, 1], [1, 1], [9, 0], [9, 3],   // CS sem 1 & 3
    [0, 1], [1, 1],                     // overlap handled by unique check
    [2, 2],                              // CS sem 5
    [3, 4], [4, 3],                      // Math
    [5, 6], [6, 6],                      // Physics sem 3 & 5
    [7, 7], [8, 7],                      // EE
  ];

  const enrollments = [];
  const seenPairs = new Set();
  for (const [si, ci] of enrollmentPairs) {
    const key = `${studentProfiles[si].id}-${courses[ci].id}`;
    if (seenPairs.has(key)) continue;
    seenPairs.add(key);
    const enr = await Enrollment.create({
      student_id: studentProfiles[si].id,
      course_id: courses[ci].id,
      academic_year: ACADEMIC_YEAR,
    });
    enrollments.push(enr);
  }
  console.log(`  ✅ ${enrollments.length} Enrollments created`);

  // ── Attendance (last 10 days for each enrollment) ─
  const statuses = ['present', 'present', 'present', 'present', 'absent', 'present', 'late', 'present', 'present', 'present'];
  let attendanceCount = 0;
  for (const enr of enrollments) {
    for (let d = 0; d < 10; d++) {
      const date = new Date();
      date.setDate(date.getDate() - d);
      await Attendance.create({
        enrollment_id: enr.id,
        date: date.toISOString().split('T')[0],
        status: statuses[(d + enr.id) % statuses.length],
        marked_by: admin.id,
      });
      attendanceCount++;
    }
  }
  console.log(`  ✅ ${attendanceCount} Attendance records created`);

  // ── Exams ─────────────────────────────────────────
  const exams = [];
  for (const course of courses.slice(0, 5)) {
    const midterm = await Exam.create({
      course_id: course.id, name: `${course.code} Midterm`, type: 'midterm',
      date: '2026-10-15', total_marks: 50, academic_year: ACADEMIC_YEAR,
    });
    const quiz = await Exam.create({
      course_id: course.id, name: `${course.code} Quiz 1`, type: 'quiz',
      date: '2026-09-20', total_marks: 20, academic_year: ACADEMIC_YEAR,
    });
    exams.push(midterm, quiz);
  }
  console.log(`  ✅ ${exams.length} Exams created`);

  // ── Results ───────────────────────────────────────
  let resultCount = 0;
  for (const exam of exams) {
    const courseEnrollments = enrollments.filter((e) => e.course_id === exam.course_id);
    for (const enr of courseEnrollments) {
      const marks = Math.round(exam.total_marks * (0.5 + Math.random() * 0.5));
      const grade = calculateGrade(marks, exam.total_marks);
      await Result.create({ exam_id: exam.id, student_id: enr.student_id, marks_obtained: marks, grade });
      resultCount++;
    }
  }
  console.log(`  ✅ ${resultCount} Results created`);

  // ── Fees ──────────────────────────────────────────
  for (const stu of studentProfiles) {
    const fee = await Fee.create({
      student_id: stu.id, academic_year: ACADEMIC_YEAR, semester: stu.semester,
      description: 'Semester Tuition Fee (INR) - Semester ' + stu.semester,
      total_amount: 50000, due_date: '2026-12-31',
    });

    // Some students have paid
    if (Math.random() > 0.4) {
      const paidAmount = Math.random() > 0.5 ? 50000 : 25000;
      await Payment.create({
        fee_id: fee.id, amount: paidAmount, payment_date: new Date(),
        payment_method: 'online', receipt_number: generateReceiptNumber(),
      });
      await fee.update({ status: paidAmount >= 50000 ? 'paid' : 'partial' });
    }
  }
  console.log('  ✅ Fees and payments created');

  console.log('\n🎉 Seed complete!\n');
  console.log('Login credentials:');
  console.log('  Admin:   admin@deccancampus.in / admin123');
  console.log('  Faculty: srinivas.reddy@deccancampus.in / faculty123');
  console.log('  Student: sai.charan@deccancampus.in / student123');
  console.log('');

  process.exit(0);
}

seed().catch((err) => {
  console.error('❌ Seed failed:', err);
  process.exit(1);
});
