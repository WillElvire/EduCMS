const tagService = require('../services/tagService');
const { successResponse, errorResponse } = require('../utils/helper');

const list = async (req, res, next) => {
  try {
    const tags = await tagService.list();
    res.json(successResponse(tags, 'Tags retrieved'));
  } catch (err) {
    next(err);
  }
};

const getById = async (req, res, next) => {
  try {
    const result = await tagService.getById(req.params.id);
    if (result.error) {
      return res.status(result.status).json(errorResponse(result.error));
    }
    res.json(successResponse(result, 'Tag retrieved'));
  } catch (err) {
    next(err);
  }
};

const create = async (req, res, next) => {
  try {
    const tag = await tagService.create({ body: req.body });
    res.status(201).json(successResponse(tag, 'Tag created'));
  } catch (err) {
    next(err);
  }
};

const update = async (req, res, next) => {
  try {
    const result = await tagService.update({ id: req.params.id, body: req.body });
    if (result.error) {
      return res.status(result.status).json(errorResponse(result.error));
    }
    res.json(successResponse(result, 'Tag updated'));
  } catch (err) {
    next(err);
  }
};

const remove = async (req, res, next) => {
  try {
    const result = await tagService.remove(req.params.id);
    if (result.error) {
      return res.status(result.status).json(errorResponse(result.error));
    }
    res.json(successResponse(null, 'Tag deleted'));
  } catch (err) {
    next(err);
  }
};

module.exports = { list, getById, create, update, remove };
