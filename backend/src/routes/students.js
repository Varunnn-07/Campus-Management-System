const router = require('express').Router();
const ctrl = require('../controllers/studentController');
const authenticate = require('../middleware/authenticate');
const authorize = require('../middleware/authorize');
const validate = require('../middleware/validate');

router.use(authenticate);

router.get('/', authorize('admin', 'faculty'), ctrl.getAll);
router.get('/:id', authorize('admin', 'faculty', 'student'), ctrl.getById);
router.post('/', authorize('admin'), validate(['email', 'password', 'first_name', 'last_name', 'roll_number', 'department', 'semester', 'admission_date']), ctrl.create);
router.put('/:id', authorize('admin'), ctrl.update);
router.delete('/:id', authorize('admin'), ctrl.remove);

module.exports = router;
