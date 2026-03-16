const express = require('express');
const router = express.Router();
const authController = require('../controllers/authController');
const { authenticate } = require('../middleware/auth');
const { loginRules, registerRules, changePasswordRules, validate } = require('../validators/authValidator');

router.post('/login', loginRules(), validate, authController.login);
router.post('/register', registerRules(), validate, authController.register);
router.get('/me', authenticate, authController.me);
router.put('/password', authenticate, changePasswordRules(), validate, authController.changePassword);

module.exports = router;
