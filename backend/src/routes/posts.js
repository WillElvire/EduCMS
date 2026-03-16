const express = require('express');
const router = express.Router();
const postController = require('../controllers/postController');
const { authenticate, roles, optionalAuth } = require('../middleware/auth');
const { createPostRules, updatePostRules, listPostRules, idParamRules, validate } = require('../validators/postValidator');

router.get('/', optionalAuth, listPostRules(), validate, postController.list);
router.get('/slug/:slug', postController.getBySlug);
router.get('/:id', optionalAuth, idParamRules(), validate, postController.getById);

router.post('/', authenticate, roles('admin', 'editor', 'author'), createPostRules(), validate, postController.create);
router.put('/:id', authenticate, roles('admin', 'editor', 'author'), updatePostRules(), validate, postController.update);
router.delete('/:id', authenticate, roles('admin', 'editor', 'author'), idParamRules(), validate, postController.remove);

module.exports = router;
