const { query } = require('../config/database');

const create = async (data) => {
  const {
    filename,
    originalName,
    filePath,
    fileType,
    fileSize,
    mimeType,
    uploadedBy,
    altText,
    caption,
    width,
    height
  } = data;

  const result = await query(
    `INSERT INTO media (filename, original_name, file_path, file_type, file_size, mime_type, uploaded_by, alt_text, caption, width, height)
     VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11)
     RETURNING *`,
    [filename, originalName, filePath, fileType || null, fileSize || null, mimeType || null, uploadedBy || null, altText || null, caption || null, width || null, height || null]
  );
  return result.rows[0];
};

const findById = async (mediaId) => {
  const result = await query(
    'SELECT * FROM media WHERE media_id = $1',
    [mediaId]
  );
  return result.rows[0] || null;
};

const findAll = async (options = {}) => {
  const { page = 1, limit = 20, fileType, uploadedBy } = options;
  const offset = (page - 1) * limit;
  const params = [];
  let where = [];
  let idx = 1;

  if (fileType) {
    where.push(`file_type = $${idx}`);
    params.push(fileType);
    idx++;
  }
  if (uploadedBy) {
    where.push(`uploaded_by = $${idx}`);
    params.push(uploadedBy);
    idx++;
  }
  const whereClause = where.length ? 'WHERE ' + where.join(' AND ') : '';
  params.push(limit, offset);

  const result = await query(
    `SELECT * FROM media ${whereClause}
     ORDER BY created_at DESC
     LIMIT $${idx} OFFSET $${idx + 1}`,
    params
  );
  const countResult = await query(
    `SELECT COUNT(*) FROM media ${whereClause}`,
    params.slice(0, idx - 1)
  );
  const total = parseInt(countResult.rows[0].count, 10);
  return { media: result.rows, total, page, limit };
};

const update = async (mediaId, data) => {
  const { altText, caption } = data;
  const result = await query(
    `UPDATE media SET alt_text = COALESCE($2, alt_text), caption = COALESCE($3, caption)
     WHERE media_id = $1 RETURNING *`,
    [mediaId, altText, caption]
  );
  return result.rows[0] || null;
};

const remove = async (mediaId) => {
  const row = await findById(mediaId);
  await query('DELETE FROM media WHERE media_id = $1', [mediaId]);
  return row;
};

module.exports = {
  create,
  findById,
  findAll,
  update,
  remove
};
