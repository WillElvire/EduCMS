const { query } = require('../config/database');

const findAll = async () => {
  const result = await query(
    'SELECT * FROM tags ORDER BY name ASC'
  );
  return result.rows;
};

const findById = async (tagId) => {
  const result = await query(
    'SELECT * FROM tags WHERE tag_id = $1',
    [tagId]
  );
  return result.rows[0] || null;
};

const findBySlug = async (slug) => {
  const result = await query(
    'SELECT * FROM tags WHERE slug = $1',
    [slug]
  );
  return result.rows[0] || null;
};

const findByName = async (name) => {
  const result = await query(
    'SELECT * FROM tags WHERE LOWER(name) = LOWER($1)',
    [name]
  );
  return result.rows[0] || null;
};

const create = async (data) => {
  const { name, slug, description } = data;
  const result = await query(
    `INSERT INTO tags (name, slug, description)
     VALUES ($1, $2, $3)
     RETURNING *`,
    [name, slug, description || null]
  );
  return result.rows[0];
};

const update = async (tagId, data) => {
  const { name, slug, description } = data;
  const result = await query(
    `UPDATE tags SET
       name = COALESCE($2, name),
       slug = COALESCE($3, slug),
       description = COALESCE($4, description)
     WHERE tag_id = $1
     RETURNING *`,
    [tagId, name, slug, description]
  );
  return result.rows[0] || null;
};

const remove = async (tagId) => {
  await query('DELETE FROM tags WHERE tag_id = $1', [tagId]);
};

const getByPostId = async (postId) => {
  const result = await query(
    `SELECT t.* FROM tags t
     INNER JOIN post_tags pt ON t.tag_id = pt.tag_id
     WHERE pt.post_id = $1`,
    [postId]
  );
  return result.rows;
};

const setPostTags = async (postId, tagIds) => {
  const client = await require('../config/database').pool.connect();
  try {
    await client.query('BEGIN');
    await client.query('DELETE FROM post_tags WHERE post_id = $1', [postId]);
    for (const tagId of tagIds) {
      await client.query(
        'INSERT INTO post_tags (post_id, tag_id) VALUES ($1, $2)',
        [postId, tagId]
      );
    }
    await client.query('COMMIT');
  } catch (e) {
    await client.query('ROLLBACK');
    throw e;
  } finally {
    client.release();
  }
};

module.exports = {
  findAll,
  findById,
  findBySlug,
  findByName,
  create,
  update,
  remove,
  getByPostId,
  setPostTags
};
