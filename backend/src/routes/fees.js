const router = require('express').Router();
const ctrl = require('../controllers/feeController');
const authenticate = require('../middleware/authenticate');
const authorize = require('../middleware/authorize');
const validate = require('../middleware/validate');

router.use(authenticate);

router.get('/', authorize('admin'), ctrl.getAll);
router.post('/', authorize('admin'), validate(['student_id', 'semester', 'description', 'total_amount', 'due_date']), ctrl.create);
router.get('/student/:studentId', authorize('admin', 'student'), ctrl.getByStudent);
router.get('/report', authorize('admin'), ctrl.report);
router.post('/:id/pay', authorize('admin'), validate(['amount', 'payment_method']), ctrl.recordPayment);

module.exports = router;
