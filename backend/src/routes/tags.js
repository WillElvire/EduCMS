const express = require('express');
const router = express.Router();
const tagController = require('../controllers/tagController');
const { authenticate, roles } = require('../middleware/auth');

router.get('/', tagController.list);
router.get('/:id', tagController.getById);
router.post('/', authenticate, roles('admin', 'editor'), tagController.create);
router.put('/:id', authenticate, roles('admin', 'editor'), tagController.update);
router.delete('/:id', authenticate, roles('admin'), tagController.remove);

module.exports = router;
