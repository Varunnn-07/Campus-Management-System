const router = require('express').Router();
const ctrl = require('../controllers/courseController');
const authenticate = require('../middleware/authenticate');
const authorize = require('../middleware/authorize');
const validate = require('../middleware/validate');

router.use(authenticate);

router.get('/', ctrl.getAll);
router.get('/:id', ctrl.getById);
router.post('/', authorize('admin'), validate(['code', 'name', 'department', 'semester', 'credits']), ctrl.create);
router.put('/:id', authorize('admin'), ctrl.update);
router.delete('/:id', authorize('admin'), ctrl.remove);
router.post('/:id/assign', authorize('admin'), validate(['faculty_id']), ctrl.assignFaculty);
router.post('/:id/enroll', authorize('admin'), validate(['student_id']), ctrl.enrollStudent);
router.get('/:id/students', authorize('admin', 'faculty'), ctrl.getStudents);

module.exports = router;
