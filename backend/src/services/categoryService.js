const categoryModel = require('../models/categories');
const { generateSlug } = require('../utils/helper');

const list = async ({ userRole, query }) => {
  const includeInactive = userRole === 'admin' || userRole === 'editor';
  const categories = await categoryModel.findAll({ includeInactive, parentId: query.parentId });
  return categories;
};

const getById = async (id) => {
  const category = await categoryModel.findById(id);
  if (!category) {
    return { error: 'Category not found', status: 404 };
  }
  return category;
};

const create = async ({ body }) => {
  const { name, slug, description, parentId, displayOrder, isActive } = body;
  const finalSlug = slug || generateSlug(name);
  const category = await categoryModel.create({
    name,
    slug: finalSlug,
    description,
    parentId,
    displayOrder,
    isActive: isActive !== false
  });
  return category;
};

const update = async ({ id, body }) => {
  const category = await categoryModel.update(id, body);
  if (!category) {
    return { error: 'Category not found', status: 404 };
  }
  return category;
};

const remove = async (id) => {
  const category = await categoryModel.findById(id);
  if (!category) {
    return { error: 'Category not found', status: 404 };
  }
  await categoryModel.remove(id);
  return { ok: true };
};

module.exports = {
  list,
  getById,
  create,
  update,
  remove
};

