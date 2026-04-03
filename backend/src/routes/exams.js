const router = require('express').Router();
const ctrl = require('../controllers/examController');
const authenticate = require('../middleware/authenticate');
const authorize = require('../middleware/authorize');
const validate = require('../middleware/validate');

router.use(authenticate);

router.get('/', ctrl.getAll);
router.post('/', authorize('admin', 'faculty'), validate(['course_id', 'name', 'type', 'date', 'total_marks']), ctrl.create);
router.put('/:id', authorize('admin', 'faculty'), ctrl.update);
router.delete('/:id', authorize('admin'), ctrl.remove);
router.post('/:id/results', authorize('faculty'), ctrl.submitResults);
router.get('/:id/results', authorize('admin', 'faculty'), ctrl.getResults);
router.get('/student/:studentId', authorize('admin', 'faculty', 'student'), ctrl.getStudentResults);

module.exports = router;
