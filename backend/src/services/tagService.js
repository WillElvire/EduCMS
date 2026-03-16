const tagModel = require('../models/tags');
const { generateSlug } = require('../utils/helper');

const list = async () => {
  return tagModel.findAll();
};

const getById = async (id) => {
  const tag = await tagModel.findById(id);
  if (!tag) {
    return { error: 'Tag not found', status: 404 };
  }
  return tag;
};

const create = async ({ body }) => {
  const { name, slug, description } = body;
  const finalSlug = slug || generateSlug(name);
  const tag = await tagModel.create({ name, slug: finalSlug, description });
  return tag;
};

const update = async ({ id, body }) => {
  const tag = await tagModel.update(id, body);
  if (!tag) {
    return { error: 'Tag not found', status: 404 };
  }
  return tag;
};

const remove = async (id) => {
  const tag = await tagModel.findById(id);
  if (!tag) {
    return { error: 'Tag not found', status: 404 };
  }
  await tagModel.remove(id);
  return { ok: true };
};

module.exports = {
  list,
  getById,
  create,
  update,
  remove
};

