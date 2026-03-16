const { body, param, query, validationResult } = require('express-validator');

const createPostRules = () => [
  body('title').trim().isLength({ min: 1, max: 255 }).withMessage('Title is required (max 255 chars)'),
  body('content').trim().notEmpty().withMessage('Content is required'),
  body('slug').optional().trim().isLength({ max: 255 }),
  body('excerpt').optional().trim(),
  body('categoryId').optional().isInt().toInt(),
  body('status').optional().isIn(['draft', 'published', 'archived']),
  body('featuredImage').optional().trim(),
  body('metaTitle').optional().trim().isLength({ max: 255 }),
  body('metaDescription').optional().trim(),
  body('metaKeywords').optional().trim(),
  body('isFeatured').optional().isBoolean().toBoolean(),
  body('allowComments').optional().isBoolean().toBoolean(),
  body('tagIds').optional().isArray(),
  body('tagIds.*').optional().isInt().toInt()
];

const updatePostRules = () => [
  param('id').isInt().toInt().withMessage('Invalid post ID'),
  body('title').optional().trim().isLength({ min: 1, max: 255 }),
  body('content').optional().trim().notEmpty(),
  body('slug').optional().trim().isLength({ max: 255 }),
  body('excerpt').optional().trim(),
  body('categoryId').optional().isInt().toInt(),
  body('status').optional().isIn(['draft', 'published', 'archived']),
  body('featuredImage').optional().trim(),
  body('metaTitle').optional().trim().isLength({ max: 255 }),
  body('metaDescription').optional().trim(),
  body('metaKeywords').optional().trim(),
  body('isFeatured').optional().isBoolean().toBoolean(),
  body('allowComments').optional().isBoolean().toBoolean(),
  body('tagIds').optional().isArray(),
  body('tagIds.*').optional().isInt().toInt()
];

const listPostRules = () => [
  query('page').optional().isInt({ min: 1 }).toInt(),
  query('limit').optional().isInt({ min: 1, max: 100 }).toInt(),
  query('status').optional().isIn(['draft', 'published', 'archived']),
  query('categoryId').optional().isInt().toInt(),
  query('authorId').optional().isInt().toInt(),
  query('tagId').optional().isInt().toInt(),
  query('featured').optional().isBoolean().toBoolean(),
  query('search').optional().trim(),
  query('orderBy').optional().isIn(['published_at', 'created_at', 'updated_at', 'title', 'view_count', 'like_count']),
  query('order').optional().isIn(['ASC', 'DESC'])
];

const idParamRules = () => [
  param('id').isInt().toInt().withMessage('Invalid post ID')
];

const validate = (req, res, next) => {
  const errors = validationResult(req);
  if (errors.isEmpty()) return next();
  const extracted = errors.array().map((e) => ({ field: e.path, message: e.msg }));
  return res.status(400).json({ success: false, message: 'Validation failed', errors: extracted });
};

module.exports = { createPostRules, updatePostRules, listPostRules, idParamRules, validate };
