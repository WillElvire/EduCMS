const postService = require('../services/postService');
const { successResponse, errorResponse } = require('../utils/helper');

const list = async (req, res, next) => {
  try {
    const result = await postService.list({ userRole: req.userRole, query: req.query });
    res.json(successResponse(result, 'Posts retrieved'));
  } catch (err) {
    next(err);
  }
};

const getById = async (req, res, next) => {
  try {
    const result = await postService.getById({ id: req.params.id, userId: req.userId, userRole: req.userRole });
    if (result.error) {
      return res.status(result.status).json(errorResponse(result.error));
    }
    res.json(successResponse(result, 'Post retrieved'));
  } catch (err) {
    next(err);
  }
};

const getBySlug = async (req, res, next) => {
  try {
    const result = await postService.getBySlug(req.params.slug);
    if (result.error) {
      return res.status(result.status).json(errorResponse(result.error));
    }
    res.json(successResponse(result, 'Post retrieved'));
  } catch (err) {
    next(err);
  }
};

const create = async (req, res, next) => {
  try {
    const post = await postService.create({ userId: req.userId, body: req.body });
    res.status(201).json(successResponse(post, 'Post created'));
  } catch (err) {
    next(err);
  }
};

const update = async (req, res, next) => {
  try {
    const result = await postService.update({
      id: req.params.id,
      userId: req.userId,
      userRole: req.userRole,
      body: req.body
    });
    if (result.error) {
      return res.status(result.status).json(errorResponse(result.error));
    }
    res.json(successResponse(result, 'Post updated'));
  } catch (err) {
    next(err);
  }
};

const remove = async (req, res, next) => {
  try {
    const result = await postService.remove({
      id: req.params.id,
      userId: req.userId,
      userRole: req.userRole
    });
    if (result.error) {
      return res.status(result.status).json(errorResponse(result.error));
    }
    res.json(successResponse(null, 'Post deleted'));
  } catch (err) {
    next(err);
  }
};

module.exports = { list, getById, getBySlug, create, update, remove };
