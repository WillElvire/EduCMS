const userService = require('../services/userService');
const { successResponse, errorResponse } = require('../utils/helper');

const getAll = async (req, res, next) => {
  try {
    const result = await userService.list({ query: req.query });
    res.json(successResponse(result, 'Users retrieved'));
  } catch (err) {
    next(err);
  }
};

const getById = async (req, res, next) => {
  try {
    const result = await userService.getById(req.params.id);
    if (result.error) {
      return res.status(result.status).json(errorResponse(result.error));
    }
    res.json(successResponse(result, 'User retrieved'));
  } catch (err) {
    next(err);
  }
};

const update = async (req, res, next) => {
  try {
    const result = await userService.update({
      id: req.params.id,
      requesterId: req.userId,
      requesterRole: req.userRole,
      body: req.body
    });
    if (result.error) {
      return res.status(result.status).json(errorResponse(result.error));
    }
    res.json(successResponse(result, 'User updated'));
  } catch (err) {
    next(err);
  }
};

module.exports = { getAll, getById, update };
