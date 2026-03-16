const { query } = require('../config/database');
const tagModel = require('./tags');
const { extractExcerpt, calculateReadingTime } = require('../utils/helper');

const getListQuery = (filters) => {
  const {
    status,
    categoryId,
    authorId,
    tagId,
    featured,
    search,
    orderBy = 'published_at',
    order = 'DESC'
  } = filters;

  const where = [];
  const params = [];
  let idx = 1;

  if (status) {
    where.push(`p.status = $${idx}`);
    params.push(status);
    idx++;
  }
  if (categoryId) {
    where.push(`p.category_id = $${idx}`);
    params.push(categoryId);
    idx++;
  }
  if (authorId) {
    where.push(`p.author_id = $${idx}`);
    params.push(authorId);
    idx++;
  }
  if (tagId) {
    where.push(`EXISTS (SELECT 1 FROM post_tags pt WHERE pt.post_id = p.post_id AND pt.tag_id = $${idx})`);
    params.push(tagId);
    idx++;
  }
  if (featured === true) {
    where.push('p.is_featured = true');
  }
  if (search) {
    where.push(`(p.title ILIKE $${idx} OR p.content ILIKE $${idx} OR p.excerpt ILIKE $${idx})`);
    params.push(`%${search}%`);
    idx++;
  }

  const validOrder = ['published_at', 'created_at', 'updated_at', 'title', 'view_count', 'like_count'];
  const orderColumn = validOrder.includes(orderBy) ? orderBy : 'published_at';
  const orderDir = order.toUpperCase() === 'ASC' ? 'ASC' : 'DESC';

  return {
    whereClause: where.length ? 'WHERE ' + where.join(' AND ') : '',
    params,
    idx,
    orderBy: `p.${orderColumn} ${orderDir}`
  };
};

const findAll = async (options = {}) => {
  const { page = 1, limit = 10, ...filters } = options;
  const offset = (page - 1) * limit;
  const { whereClause, params, idx, orderBy } = getListQuery(filters);
  const listParams = [...params, limit, offset];

  const result = await query(
    `SELECT p.*, u.username as author_name, c.name as category_name, c.slug as category_slug
     FROM posts p
     LEFT JOIN users u ON p.author_id = u.user_id
     LEFT JOIN categories c ON p.category_id = c.category_id
     ${whereClause}
     ORDER BY ${orderBy} NULLS LAST
     LIMIT $${idx} OFFSET $${idx + 1}`,
    listParams
  );

  const countResult = await query(
    `SELECT COUNT(*) FROM posts p ${whereClause}`,
    params
  );
  const total = parseInt(countResult.rows[0].count, 10);

  const posts = result.rows;
  for (const post of posts) {
    post.tags = await tagModel.getByPostId(post.post_id);
  }

  return { posts, total, page, limit };
};

const findById = async (postId, options = {}) => {
  const { includeTags = true } = options;
  const result = await query(
    `SELECT p.*, u.username as author_name, u.avatar as author_avatar, c.name as category_name, c.slug as category_slug
     FROM posts p
     LEFT JOIN users u ON p.author_id = u.user_id
     LEFT JOIN categories c ON p.category_id = c.category_id
     WHERE p.post_id = $1`,
    [postId]
  );
  const post = result.rows[0] || null;
  if (post && includeTags) {
    post.tags = await tagModel.getByPostId(post.post_id);
  }
  return post;
};

const findBySlug = async (slug) => {
  const result = await query(
    `SELECT p.*, u.username as author_name, u.avatar as author_avatar, c.name as category_name, c.slug as category_slug
     FROM posts p
     LEFT JOIN users u ON p.author_id = u.user_id
     LEFT JOIN categories c ON p.category_id = c.category_id
     WHERE p.slug = $1`,
    [slug]
  );
  const post = result.rows[0] || null;
  if (post) {
    post.tags = await tagModel.getByPostId(post.post_id);
  }
  return post;
};

const create = async (data) => {
  const {
    title,
    slug,
    content,
    excerpt,
    authorId,
    categoryId,
    status = 'draft',
    featuredImage,
    metaTitle,
    metaDescription,
    metaKeywords,
    isFeatured = false,
    allowComments = true,
    tagIds = []
  } = data;

  const excerptText = excerpt || extractExcerpt(content);
  const readingTime = calculateReadingTime(content);

  const result = await query(
    `INSERT INTO posts (
      title, slug, content, excerpt, author_id, category_id, status,
      featured_image, meta_title, meta_description, meta_keywords,
      is_featured, allow_comments, reading_time, published_at
    ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14,
      CASE WHEN $7 = 'published' THEN CURRENT_TIMESTAMP ELSE NULL END)
    RETURNING *`,
    [
      title, slug, content, excerptText, authorId, categoryId || null, status,
      featuredImage || null, metaTitle || null, metaDescription || null, metaKeywords || null,
      isFeatured, allowComments, readingTime
    ]
  );
  const post = result.rows[0];
  if (tagIds.length) await tagModel.setPostTags(post.post_id, tagIds);
  post.tags = await tagModel.getByPostId(post.post_id);
  return post;
};

const update = async (postId, data) => {
  const existing = await findById(postId, { includeTags: false });
  if (!existing) return null;

  const {
    title,
    slug,
    content,
    excerpt,
    categoryId,
    status,
    featuredImage,
    metaTitle,
    metaDescription,
    metaKeywords,
    isFeatured,
    allowComments,
    tagIds
  } = data;

  const contentToUse = content !== undefined ? content : existing.content;
  const excerptText = excerpt !== undefined ? excerpt : (existing.excerpt || extractExcerpt(contentToUse));
  const readingTime = content !== undefined ? calculateReadingTime(contentToUse) : existing.reading_time;

  const newStatus = status !== undefined ? status : existing.status;
  const wasPublished = existing.status === 'published';
  const willPublish = newStatus === 'published';

  const result = await query(
    `UPDATE posts SET
       title = COALESCE($2, title),
       slug = COALESCE($3, slug),
       content = COALESCE($4, content),
       excerpt = $5,
       category_id = COALESCE($6, category_id),
       status = COALESCE($7, status),
       featured_image = COALESCE($8, featured_image),
       meta_title = COALESCE($9, meta_title),
       meta_description = COALESCE($10, meta_description),
       meta_keywords = COALESCE($11, meta_keywords),
       is_featured = COALESCE($12, is_featured),
       allow_comments = COALESCE($13, allow_comments),
       reading_time = $14,
       published_at = CASE
         WHEN $7 = 'published' AND published_at IS NULL THEN CURRENT_TIMESTAMP
         WHEN $7 != 'published' THEN NULL
         ELSE published_at
       END
     WHERE post_id = $1
     RETURNING *`,
    [
      postId, title, slug, content, excerptText, categoryId, newStatus,
      featuredImage, metaTitle, metaDescription, metaKeywords, isFeatured, allowComments, readingTime
    ]
  );
  const post = result.rows[0];
  if (tagIds !== undefined) await tagModel.setPostTags(postId, tagIds);
  if (post) post.tags = await tagModel.getByPostId(post.post_id);
  return post || null;
};

const incrementViewCount = async (postId) => {
  await query(
    'UPDATE posts SET view_count = view_count + 1 WHERE post_id = $1',
    [postId]
  );
};

const remove = async (postId) => {
  await query('DELETE FROM posts WHERE post_id = $1', [postId]);
};

module.exports = {
  findAll,
  findById,
  findBySlug,
  create,
  update,
  incrementViewCount,
  remove
};
