const postModel = require('../models/post');
const { generateSlug, generateUniqueSlug, getPaginationMeta } = require('../utils/helper');

const isContentManager = (role) => ['admin', 'editor', 'author'].includes(role);

const list = async ({ userRole, query }) => {
  const options = {
    page: query.page || 1,
    limit: query.limit || 10,
    status: query.status,
    categoryId: query.categoryId,
    authorId: query.authorId,
    tagId: query.tagId,
    featured: query.featured,
    search: query.search,
    orderBy: query.orderBy,
    order: query.order
  };

  if (!isContentManager(userRole)) {
    options.status = 'published';
  }

  const result = await postModel.findAll(options);
  const meta = getPaginationMeta(result.total, result.page, result.limit);
  return { ...result, meta };
};

const getById = async ({ id, userId, userRole }) => {
  const post = await postModel.findById(id);
  if (!post) {
    return { error: 'Post not found', status: 404 };
  }
  if (post.status !== 'published' && userId !== post.author_id && !['admin', 'editor'].includes(userRole)) {
    return { error: 'Access denied', status: 403 };
  }
  return post;
};

const getBySlug = async (slug) => {
  const post = await postModel.findBySlug(slug);
  if (!post || post.status !== 'published') {
    return { error: 'Post not found', status: 404 };
  }
  await postModel.incrementViewCount(post.post_id);
  post.view_count = (post.view_count || 0) + 1;
  return post;
};

const slugExists = async (slug) => {
  const p = await postModel.findBySlug(slug);
  return !!p;
};

const create = async ({ userId, body }) => {
  const data = { ...body, authorId: userId };
  if (!data.slug) {
    data.slug = await generateUniqueSlug(data.title, slugExists);
  } else {
    data.slug = generateSlug(data.slug);
  }
  const post = await postModel.create(data);
  return post;
};

const update = async ({ id, userId, userRole, body }) => {
  const existing = await postModel.findById(id);
  if (!existing) {
    return { error: 'Post not found', status: 404 };
  }
  if (!['admin', 'editor'].includes(userRole) && existing.author_id !== userId) {
    return { error: 'Access denied', status: 403 };
  }
  const data = { ...body };
  if (data.slug) {
    data.slug = generateSlug(data.slug);
  }
  const post = await postModel.update(id, data);
  return post;
};

const remove = async ({ id, userId, userRole }) => {
  const existing = await postModel.findById(id);
  if (!existing) {
    return { error: 'Post not found', status: 404 };
  }
  if (!['admin', 'editor'].includes(userRole) && existing.author_id !== userId) {
    return { error: 'Access denied', status: 403 };
  }
  await postModel.remove(id);
  return { ok: true };
};

module.exports = {
  list,
  getById,
  getBySlug,
  create,
  update,
  remove
};

