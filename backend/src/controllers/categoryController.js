const categoryService = require('../services/categoryService');
const { successResponse, errorResponse } = require('../utils/helper');

const list = async (req, res, next) => {
  try {
    const categories = await categoryService.list({ userRole: req.userRole, query: req.query });
    res.json(successResponse(categories, 'Categories retrieved'));
  } catch (err) {
    next(err);
  }
};

const getById = async (req, res, next) => {
  try {
    const result = await categoryService.getById(req.params.id);
    if (result.error) {
      return res.status(result.status).json(errorResponse(result.error));
    }
    res.json(successResponse(result, 'Category retrieved'));
  } catch (err) {
    next(err);
  }
};

const create = async (req, res, next) => {
  try {
    const category = await categoryService.create({ body: req.body });
    res.status(201).json(successResponse(category, 'Category created'));
  } catch (err) {
    next(err);
  }
};

const update = async (req, res, next) => {
  try {
    const result = await categoryService.update({ id: req.params.id, body: req.body });
    if (result.error) {
      return res.status(result.status).json(errorResponse(result.error));
    }
    res.json(successResponse(result, 'Category updated'));
  } catch (err) {
    next(err);
  }
};

const remove = async (req, res, next) => {
  try {
    const result = await categoryService.remove(req.params.id);
    if (result.error) {
      return res.status(result.status).json(errorResponse(result.error));
    }
    res.json(successResponse(null, 'Category deleted'));
  } catch (err) {
    next(err);
  }
};

module.exports = { list, getById, create, update, remove };
