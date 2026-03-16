const analyticsService = require('../services/analyticsService');
const { successResponse } = require('../utils/helper');

const dashboard = async (req, res, next) => {
  try {
    const data = await analyticsService.getDashboard();
    res.json(successResponse(data, 'Dashboard stats retrieved'));
  } catch (err) {
    next(err);
  }
};

const postStats = async (req, res, next) => {
  try {
    const rows = await analyticsService.getPostStats();
    res.json(successResponse(rows, 'Post statistics retrieved'));
  } catch (err) {
    next(err);
  }
};

module.exports = { dashboard, postStats };
