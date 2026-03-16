const express = require('express');
const router = express.Router();
const categoryController = require('../controllers/categoryController');
const { authenticate, roles } = require('../middleware/auth');

router.get('/', categoryController.list);
router.get('/:id', categoryController.getById);
router.post('/', authenticate, roles('admin', 'editor'), categoryController.create);
router.put('/:id', authenticate, roles('admin', 'editor'), categoryController.update);
router.delete('/:id', authenticate, roles('admin'), categoryController.remove);

module.exports = router;
