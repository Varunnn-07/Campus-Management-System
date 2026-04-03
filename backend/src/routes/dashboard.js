const router = require('express').Router();
const ctrl = require('../controllers/dashboardController');
const authenticate = require('../middleware/authenticate');

router.use(authenticate);

router.get('/stats', ctrl.getStats);
router.get('/recent', ctrl.getRecent);

module.exports = router;
