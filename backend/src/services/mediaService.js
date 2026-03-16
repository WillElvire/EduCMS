const path = require('path');
const fs = require('fs');
const mediaModel = require('../models/media');
const { getPaginationMeta } = require('../utils/helper');

const upload = async ({ file, userId }) => {
  if (!file) {
    return { error: 'No file uploaded', status: 400 };
  }
  const relativePath = path.relative(path.join(__dirname, '../../'), file.path).replace(/\\/g, '/');
  const media = await mediaModel.create({
    filename: file.filename,
    originalName: file.originalname,
    filePath: relativePath,
    fileType: file.mimetype.split('/')[0],
    fileSize: file.size,
    mimeType: file.mimetype,
    uploadedBy: userId
  });
  return media;
};

const list = async ({ query, userId, userRole }) => {
  const { page = 1, limit = 20, fileType, uploadedBy } = query;
  const result = await mediaModel.findAll({
    page,
    limit,
    fileType,
    uploadedBy: userRole === 'admin' ? uploadedBy : userId
  });
  const meta = getPaginationMeta(result.total, result.page, result.limit);
  return { ...result, meta };
};

const getById = async (id) => {
  const media = await mediaModel.findById(id);
  if (!media) {
    return { error: 'Media not found', status: 404 };
  }
  return media;
};

const update = async ({ id, body, userId, userRole }) => {
  const media = await mediaModel.findById(id);
  if (!media) {
    return { error: 'Media not found', status: 404 };
  }
  if (userRole !== 'admin' && media.uploaded_by !== userId) {
    return { error: 'Access denied', status: 403 };
  }
  const updated = await mediaModel.update(id, {
    altText: body.altText,
    caption: body.caption
  });
  return updated;
};

const remove = async ({ id, userId, userRole }) => {
  const media = await mediaModel.findById(id);
  if (!media) {
    return { error: 'Media not found', status: 404 };
  }
  if (userRole !== 'admin' && media.uploaded_by !== userId) {
    return { error: 'Access denied', status: 403 };
  }
  await mediaModel.remove(id);
  const fullPath = path.join(__dirname, '../..', media.file_path);
  if (fs.existsSync(fullPath)) {
    fs.unlinkSync(fullPath);
  }
  return { ok: true };
};

module.exports = {
  upload,
  list,
  getById,
  update,
  remove
};

