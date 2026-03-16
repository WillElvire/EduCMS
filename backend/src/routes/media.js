const express = require('express');
const router = express.Router();
const mediaController = require('../controllers/mediaController');
const { authenticate, roles } = require('../middleware/auth');
const { upload } = require('../middleware/upload');

router.post('/upload', authenticate, roles('admin', 'editor', 'author'), upload.single('file'), mediaController.upload);
router.get('/', authenticate, mediaController.list);
router.get('/:id', authenticate, mediaController.getById);
router.put('/:id', authenticate, mediaController.update);
router.delete('/:id', authenticate, mediaController.remove);

module.exports = router;
