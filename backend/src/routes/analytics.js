const express = require('express');
const router = express.Router();
const analyticsController = require('../controllers/analyticsController');
const { authenticate, roles } = require('../middleware/auth');

router.get('/dashboard', authenticate, roles('admin', 'editor'), analyticsController.dashboard);
router.get('/posts', authenticate, roles('admin', 'editor'), analyticsController.postStats);

module.exports = router;
