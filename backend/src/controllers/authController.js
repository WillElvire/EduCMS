const authService = require('../services/authService');
const { successResponse, errorResponse } = require('../utils/helper');

const login = async (req, res, next) => {
  try {
    const { email, password } = req.body;
    const result = await authService.login({ email, password });
    if (result.error) {
      return res.status(result.status).json(errorResponse(result.error));
    }
    res.json(successResponse(
      { token: result.token, user: result.user },
      'Login successful'
    ));
  } catch (err) {
    next(err);
  }
};

const register = async (req, res, next) => {
  try {
    const { username, email, password, firstName, lastName } = req.body;
    const result = await authService.register({ username, email, password, firstName, lastName });
    if (result.error) {
      return res.status(result.status).json(errorResponse(result.error));
    }
    res.status(201).json(successResponse(
      { token: result.token, user: result.user },
      'Registration successful'
    ));
  } catch (err) {
    next(err);
  }
};

const me = async (req, res, next) => {
  try {
    const result = await authService.getProfile(req.userId);
    if (result.error) {
      return res.status(result.status).json(errorResponse(result.error));
    }
    res.json(successResponse(result, 'Profile retrieved'));
  } catch (err) {
    next(err);
  }
};

const changePassword = async (req, res, next) => {
  try {
    const { currentPassword, newPassword } = req.body;
    const result = await authService.changePassword({ userId: req.userId, currentPassword, newPassword });
    if (result.error) {
      return res.status(result.status).json(errorResponse(result.error));
    }
    res.json(successResponse(null, 'Password updated successfully'));
  } catch (err) {
    next(err);
  }
};

module.exports = { login, register, me, changePassword };
