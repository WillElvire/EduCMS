const mediaService = require('../services/mediaService');
const { successResponse, errorResponse } = require('../utils/helper');

const upload = async (req, res, next) => {
  try {
    const result = await mediaService.upload({ file: req.file, userId: req.userId });
    if (result.error) {
      return res.status(result.status).json(errorResponse(result.error));
    }
    res.status(201).json(successResponse(result, 'File uploaded'));
  } catch (err) {
    next(err);
  }
};

const list = async (req, res, next) => {
  try {
    const result = await mediaService.list({ query: req.query, userId: req.userId, userRole: req.userRole });
    res.json(successResponse(result, 'Media retrieved'));
  } catch (err) {
    next(err);
  }
};

const getById = async (req, res, next) => {
  try {
    const result = await mediaService.getById(req.params.id);
    if (result.error) {
      return res.status(result.status).json(errorResponse(result.error));
    }
    res.json(successResponse(result, 'Media retrieved'));
  } catch (err) {
    next(err);
  }
};

const update = async (req, res, next) => {
  try {
    const result = await mediaService.update({
      id: req.params.id,
      body: req.body,
      userId: req.userId,
      userRole: req.userRole
    });
    if (result.error) {
      return res.status(result.status).json(errorResponse(result.error));
    }
    res.json(successResponse(result, 'Media updated'));
  } catch (err) {
    next(err);
  }
};

const remove = async (req, res, next) => {
  try {
    const result = await mediaService.remove({
      id: req.params.id,
      userId: req.userId,
      userRole: req.userRole
    });
    if (result.error) {
      return res.status(result.status).json(errorResponse(result.error));
    }
    res.json(successResponse(null, 'Media deleted'));
  } catch (err) {
    next(err);
  }
};

module.exports = { upload, list, getById, update, remove };
