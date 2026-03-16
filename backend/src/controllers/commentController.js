const commentService = require('../services/commentService');
const { successResponse, errorResponse } = require('../utils/helper');

const getByPostId = async (req, res, next) => {
  try {
    const comments = await commentService.getByPostId(req.params.postId);
    res.json(successResponse(comments, 'Comments retrieved'));
  } catch (err) {
    next(err);
  }
};

const list = async (req, res, next) => {
  try {
    const result = await commentService.list({ query: req.query });
    res.json(successResponse(result, 'Comments retrieved'));
  } catch (err) {
    next(err);
  }
};

const create = async (req, res, next) => {
  try {
    const result = await commentService.create({
      body: req.body,
      userId: req.userId,
      ip: req.ip,
      userAgent: req.get('User-Agent')
    });
    if (result.error) {
      return res.status(result.status).json(errorResponse(result.error));
    }
    res.status(201).json(successResponse(result, 'Comment submitted'));
  } catch (err) {
    next(err);
  }
};

const updateStatus = async (req, res, next) => {
  try {
    const result = await commentService.updateStatus({ id: req.params.id, status: req.body.status });
    if (result.error) {
      return res.status(result.status).json(errorResponse(result.error));
    }
    res.json(successResponse(result, 'Comment status updated'));
  } catch (err) {
    next(err);
  }
};

const remove = async (req, res, next) => {
  try {
    const result = await commentService.remove({
      id: req.params.id,
      userId: req.userId,
      userRole: req.userRole
    });
    if (result.error) {
      return res.status(result.status).json(errorResponse(result.error));
    }
    res.json(successResponse(null, 'Comment deleted'));
  } catch (err) {
    next(err);
  }
};

module.exports = { getByPostId, list, create, updateStatus, remove };
