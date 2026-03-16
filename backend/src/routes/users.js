const express = require('express');
const router = express.Router();
const userController = require('../controllers/userController');
const { authenticate, roles } = require('../middleware/auth');

router.get('/', authenticate, roles('admin', 'editor'), userController.getAll);
router.get('/:id', authenticate, userController.getById);
router.put('/:id', authenticate, userController.update);

module.exports = router;
