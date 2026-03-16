const userModel = require('../models/user');
const { getPaginationMeta } = require('../utils/helper');

const list = async ({ query }) => {
  const { page = 1, limit = 10, role, search } = query;
  const result = await userModel.getAll({ page, limit, role, search });
  const meta = getPaginationMeta(result.total, page, limit);
  return { ...result, meta };
};

const getById = async (id) => {
  const user = await userModel.findById(id);
  if (!user) {
    return { error: 'User not found', status: 404 };
  }
  return user;
};

const update = async ({ id, requesterId, requesterRole, body }) => {
  if (requesterRole !== 'admin' && parseInt(id, 10) !== requesterId) {
    return { error: 'You can only update your own profile', status: 403 };
  }
  const data = { ...body };
  if (requesterRole !== 'admin') {
    delete data.role;
    delete data.is_active;
  }
  const user = await userModel.update(id, data);
  if (!user) {
    return { error: 'User not found', status: 404 };
  }
  return user;
};

module.exports = {
  list,
  getById,
  update
};

