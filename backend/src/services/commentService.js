const commentModel = require('../models/comment');
const postModel = require('../models/post');
const { getPaginationMeta } = require('../utils/helper');

const getByPostId = async (postId) => {
  const comments = await commentModel.findByPostId(postId, { status: 'approved' });
  return comments;
};

const list = async ({ query }) => {
  const { page = 1, limit = 20, status, postId } = query;
  const result = await commentModel.findAll({ page, limit, status, postId });
  const meta = getPaginationMeta(result.total, result.page, result.limit);
  return { ...result, meta };
};

const create = async ({ body, userId, ip, userAgent }) => {
  const { postId, parentId, content } = body;
  const post = await postModel.findById(postId);
  if (!post) {
    return { error: 'Post not found', status: 404 };
  }
  if (!post.allow_comments) {
    return { error: 'Comments are disabled for this post', status: 400 };
  }
  const status = 'pending';
  const comment = await commentModel.create({
    postId,
    userId: userId || null,
    parentId: parentId || null,
    content,
    status,
    ipAddress: ip,
    userAgent
  });
  return comment;
};

const updateStatus = async ({ id, status }) => {
  const comment = await commentModel.updateStatus(id, status);
  if (!comment) {
    return { error: 'Comment not found', status: 404 };
  }
  return comment;
};

const remove = async ({ id, userId, userRole }) => {
  const comment = await commentModel.findById(id);
  if (!comment) {
    return { error: 'Comment not found', status: 404 };
  }
  if (userRole !== 'admin' && userRole !== 'editor' && comment.user_id !== userId) {
    return { error: 'Access denied', status: 403 };
  }
  await commentModel.remove(id);
  return { ok: true };
};

module.exports = {
  getByPostId,
  list,
  create,
  updateStatus,
  remove
};

