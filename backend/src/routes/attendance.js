const router = require('express').Router();
const ctrl = require('../controllers/attendanceController');
const authenticate = require('../middleware/authenticate');
const authorize = require('../middleware/authorize');

router.use(authenticate);

router.post('/mark', authorize('admin', 'faculty'), ctrl.mark);
router.get('/course/:courseId', authorize('admin', 'faculty'), ctrl.byCourse);
router.get('/student/:studentId', authorize('admin', 'faculty', 'student'), ctrl.byStudent);
router.get('/report', authorize('admin', 'faculty'), ctrl.report);

module.exports = router;
