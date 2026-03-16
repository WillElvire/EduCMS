const { query } = require('../config/database');
const bcrypt = require('bcryptjs');

const findByEmail = async (email) => {
  const result = await query(
    'SELECT * FROM users WHERE email = $1',
    [email]
  );
  return result.rows[0] || null;
};

const findByUsername = async (username) => {
  const result = await query(
    'SELECT * FROM users WHERE username = $1',
    [username]
  );
  return result.rows[0] || null;
};

const findById = async (userId) => {
  const result = await query(
    'SELECT user_id, username, email, first_name, last_name, role, bio, avatar, created_at, last_login, is_active FROM users WHERE user_id = $1',
    [userId]
  );
  return result.rows[0] || null;
};

const create = async (data) => {
  const {
    username,
    email,
    password,
    firstName,
    lastName,
    role = 'subscriber'
  } = data;

  const passwordHash = await bcrypt.hash(password, 10);
  const result = await query(
    `INSERT INTO users (username, email, password_hash, first_name, last_name, role)
     VALUES ($1, $2, $3, $4, $5, $6)
     RETURNING user_id, username, email, first_name, last_name, role, created_at`,
    [username, email, passwordHash, firstName || null, lastName || null, role]
  );
  return result.rows[0];
};

const updateLastLogin = async (userId) => {
  await query(
    'UPDATE users SET last_login = CURRENT_TIMESTAMP WHERE user_id = $1',
    [userId]
  );
};

const update = async (userId, data) => {
  const fields = [];
  const values = [];
  let i = 1;

  const allowed = ['first_name', 'last_name', 'bio', 'avatar', 'role', 'is_active'];
  for (const [key, value] of Object.entries(data)) {
    const dbKey = key.replace(/([A-Z])/g, '_$1').toLowerCase();
    if (allowed.includes(dbKey) && value !== undefined) {
      fields.push(`${dbKey} = $${i}`);
      values.push(value);
      i++;
    }
  }
  if (fields.length === 0) return findById(userId);
  values.push(userId);
  const result = await query(
    `UPDATE users SET ${fields.join(', ')} WHERE user_id = $${i}
     RETURNING user_id, username, email, first_name, last_name, role, bio, avatar, created_at, is_active`,
    values
  );
  return result.rows[0] || null;
};

const updatePassword = async (userId, newPassword) => {
  const passwordHash = await bcrypt.hash(newPassword, 10);
  await query(
    'UPDATE users SET password_hash = $1 WHERE user_id = $2',
    [passwordHash, userId]
  );
};

const comparePassword = (plain, hash) => bcrypt.compare(plain, hash);

const getAll = async (options = {}) => {
  const { page = 1, limit = 10, role, search } = options;
  const offset = (page - 1) * limit;
  let where = [];
  const params = [];
  let idx = 1;

  if (role) {
    where.push(`role = $${idx}`);
    params.push(role);
    idx++;
  }
  if (search) {
    where.push(`(username ILIKE $${idx} OR email ILIKE $${idx} OR first_name ILIKE $${idx} OR last_name ILIKE $${idx})`);
    params.push(`%${search}%`);
    idx++;
  }
  const whereClause = where.length ? 'WHERE ' + where.join(' AND ') : '';
  params.push(limit, offset);

  const result = await query(
    `SELECT user_id, username, email, first_name, last_name, role, avatar, created_at, last_login, is_active
     FROM users ${whereClause}
     ORDER BY created_at DESC
     LIMIT $${idx} OFFSET $${idx + 1}`,
    params
  );
  const countResult = await query(
    `SELECT COUNT(*) FROM users ${whereClause}`,
    params.slice(0, idx - 1)
  );
  const total = parseInt(countResult.rows[0].count, 10);
  return { users: result.rows, total, page, limit };
};

module.exports = {
  findByEmail,
  findByUsername,
  findById,
  create,
  update,
  updateLastLogin,
  updatePassword,
  comparePassword,
  getAll
};
