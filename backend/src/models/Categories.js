const { query } = require('../config/database');

const findAll = async (options = {}) => {
  const { includeInactive = false, parentId } = options;
  let where = includeInactive ? '' : 'WHERE is_active = true';
  const params = [];

  if (parentId !== undefined) {
    where += (where ? ' AND ' : 'WHERE ') + 'parent_id = $1';
    params.push(parentId);
  }

  const result = await query(
    `SELECT * FROM categories ${where}
     ORDER BY display_order ASC, name ASC`,
    params
  );
  return result.rows;
};

const findById = async (categoryId) => {
  const result = await query(
    'SELECT * FROM categories WHERE category_id = $1',
    [categoryId]
  );
  return result.rows[0] || null;
};

const findBySlug = async (slug) => {
  const result = await query(
    'SELECT * FROM categories WHERE slug = $1',
    [slug]
  );
  return result.rows[0] || null;
};

const create = async (data) => {
  const { name, slug, description, parentId, displayOrder = 0, isActive = true } = data;
  const result = await query(
    `INSERT INTO categories (name, slug, description, parent_id, display_order, is_active)
     VALUES ($1, $2, $3, $4, $5, $6)
     RETURNING *`,
    [name, slug, description || null, parentId || null, displayOrder, isActive]
  );
  return result.rows[0];
};

const update = async (categoryId, data) => {
  const { name, slug, description, parentId, displayOrder, isActive } = data;
  const result = await query(
    `UPDATE categories SET
       name = COALESCE($2, name),
       slug = COALESCE($3, slug),
       description = COALESCE($4, description),
       parent_id = COALESCE($5, parent_id),
       display_order = COALESCE($6, display_order),
       is_active = COALESCE($7, is_active)
     WHERE category_id = $1
     RETURNING *`,
    [categoryId, name, slug, description, parentId, displayOrder, isActive]
  );
  return result.rows[0] || null;
};

const remove = async (categoryId) => {
  await query('DELETE FROM categories WHERE category_id = $1', [categoryId]);
};

const getPostCount = async (categoryId) => {
  const result = await query(
    'SELECT COUNT(*) FROM posts WHERE category_id = $1 AND status = $2',
    [categoryId, 'published']
  );
  return parseInt(result.rows[0].count, 10);
};

module.exports = {
  findAll,
  findById,
  findBySlug,
  create,
  update,
  remove,
  getPostCount
};
