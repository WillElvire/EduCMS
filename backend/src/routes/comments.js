const express = require('express');
const router = express.Router();
const commentController = require('../controllers/commentController');
const { authenticate, roles, optionalAuth } = require('../middleware/auth');

router.get('/post/:postId', commentController.getByPostId);
router.get('/', authenticate, roles('admin', 'editor'), commentController.list);
router.post('/', optionalAuth, commentController.create);
router.put('/:id/status', authenticate, roles('admin', 'editor'), commentController.updateStatus);
router.delete('/:id', authenticate, commentController.remove);

module.exports = router;
