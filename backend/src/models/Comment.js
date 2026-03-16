const { query } = require('../config/database');

const create = async (data) => {
  const { postId, userId, parentId, content, status = 'pending', ipAddress, userAgent } = data;
  const result = await query(
    `INSERT INTO comments (post_id, user_id, parent_id, content, status, ip_address, user_agent)
     VALUES ($1, $2, $3, $4, $5, $6, $7)
     RETURNING *`,
    [postId, userId || null, parentId || null, content, status, ipAddress || null, userAgent || null]
  );
  return result.rows[0];
};

const findById = async (commentId) => {
  const result = await query(
    `SELECT c.*, u.username, u.avatar
     FROM comments c
     LEFT JOIN users u ON c.user_id = u.user_id
     WHERE c.comment_id = $1`,
    [commentId]
  );
  return result.rows[0] || null;
};

const findByPostId = async (postId, options = {}) => {
  const { status = 'approved', includeReplies = true } = options;
  const result = await query(
    `SELECT c.*, u.username, u.avatar, u.first_name, u.last_name
     FROM comments c
     LEFT JOIN users u ON c.user_id = u.user_id
     WHERE c.post_id = $1 AND c.status = $2
     ORDER BY c.created_at ASC`,
    [postId, status]
  );
  const comments = result.rows;
  if (!includeReplies) {
    return comments.filter((c) => !c.parent_id);
  }
  const byId = {};
  comments.forEach((c) => { byId[c.comment_id] = { ...c, replies: [] }; });
  const roots = [];
  comments.forEach((c) => {
    const node = byId[c.comment_id];
    if (!c.parent_id) roots.push(node);
    else if (byId[c.parent_id]) byId[c.parent_id].replies.push(node);
  });
  return roots;
};

const findAll = async (options = {}) => {
  const { page = 1, limit = 20, status, postId } = options;
  const offset = (page - 1) * limit;
  const params = [];
  let where = [];
  let idx = 1;

  if (status) {
    where.push(`c.status = $${idx}`);
    params.push(status);
    idx++;
  }
  if (postId) {
    where.push(`c.post_id = $${idx}`);
    params.push(postId);
    idx++;
  }
  const whereClause = where.length ? 'WHERE ' + where.join(' AND ') : '';
  params.push(limit, offset);

  const result = await query(
    `SELECT c.*, p.title as post_title, u.username
     FROM comments c
     LEFT JOIN posts p ON c.post_id = p.post_id
     LEFT JOIN users u ON c.user_id = u.user_id
     ${whereClause}
     ORDER BY c.created_at DESC
     LIMIT $${idx} OFFSET $${idx + 1}`,
    params
  );
  const countResult = await query(
    `SELECT COUNT(*) FROM comments c ${whereClause}`,
    params.slice(0, idx - 1)
  );
  const total = parseInt(countResult.rows[0].count, 10);
  return { comments: result.rows, total, page, limit };
};

const updateStatus = async (commentId, status) => {
  const result = await query(
    'UPDATE comments SET status = $1 WHERE comment_id = $2 RETURNING *',
    [status, commentId]
  );
  return result.rows[0] || null;
};

const update = async (commentId, content) => {
  const result = await query(
    'UPDATE comments SET content = $1 WHERE comment_id = $2 RETURNING *',
    [content, commentId]
  );
  return result.rows[0] || null;
};

const remove = async (commentId) => {
  await query('DELETE FROM comments WHERE comment_id = $1 OR parent_id = $1', [commentId]);
};

module.exports = {
  create,
  findById,
  findByPostId,
  findAll,
  update,
  updateStatus,
  remove
};
