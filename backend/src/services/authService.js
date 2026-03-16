const userModel = require('../models/user');
const { generateSlug } = require('../utils/helper');
const { generateToken } = require('../middleware/auth');
const { query } = require('../config/database');

const login = async ({ email, password }) => {
  const user = await userModel.findByEmail(email);
  if (!user) {
    return { error: 'Invalid email or password', status: 401 };
  }

  const match = await userModel.comparePassword(password, user.password_hash);
  if (!match) {
    return { error: 'Invalid email or password', status: 401 };
  }

  if (!user.is_active) {
    return { error: 'Account is deactivated', status: 403 };
  }

  await userModel.updateLastLogin(user.user_id);
  const token = generateToken(user.user_id);
  const profile = await userModel.findById(user.user_id);

  return { token, user: profile };
};

const register = async ({ username, email, password, firstName, lastName }) => {
  const existingByEmail = await userModel.findByEmail(email);
  if (existingByEmail) {
    return { error: 'Email already registered', status: 409 };
  }

  const existingByUsername = await userModel.findByUsername(username);
  if (existingByUsername) {
    return { error: 'Username already taken', status: 409 };
  }

  // slug could be used later for profiles
  generateSlug(username);

  const user = await userModel.create({
    username,
    email,
    password,
    firstName,
    lastName,
    role: 'subscriber'
  });

  const token = generateToken(user.user_id);
  return { token, user };
};

const getProfile = async (userId) => {
  const user = await userModel.findById(userId);
  if (!user) {
    return { error: 'User not found', status: 404 };
  }
  return user;
};

const changePassword = async ({ userId, currentPassword, newPassword }) => {
  const dbUser = await query(
    'SELECT password_hash FROM users WHERE user_id = $1',
    [userId]
  );

  if (!dbUser.rows[0]) {
    return { error: 'User not found', status: 404 };
  }

  const match = await userModel.comparePassword(currentPassword, dbUser.rows[0].password_hash);
  if (!match) {
    return { error: 'Current password is incorrect', status: 400 };
  }

  await userModel.updatePassword(userId, newPassword);
  return { ok: true };
};

module.exports = {
  login,
  register,
  getProfile,
  changePassword
};

