const router = require('express').Router();
const auth = require('../controllers/authController');
const authenticate = require('../middleware/authenticate');
const authorize = require('../middleware/authorize');
const validate = require('../middleware/validate');

router.post('/register', authenticate, authorize('admin'), validate(['email', 'password', 'role', 'first_name', 'last_name']), auth.register);
router.post('/login', validate(['email', 'password']), auth.login);
router.get('/me', authenticate, auth.getMe);
router.put('/password', authenticate, validate(['current_password', 'new_password']), auth.changePassword);

module.exports = router;
