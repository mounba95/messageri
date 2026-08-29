const path = require('path');
const { v4: uuidv4 } = require('uuid');
const asyncHandler = require('../utils/asyncHandler');
const ApiError = require('../utils/ApiError');
const { messageTypeForMime, isImage } = require('../utils/fileTypes');
const prisma = require('../config/prisma');
const { toPublicUser } = require('../utils/serializers');
const storage = require('../storage');

function generatedFilename(originalname) {
  return `${uuidv4()}${path.extname(originalname)}`;
}

const uploadFile = asyncHandler(async (req, res) => {
  if (!req.file) throw ApiError.badRequest('Aucun fichier fourni');

  const maxBytes = (req.uploadSettings?.maxFileSizeMb ?? 20) * 1024 * 1024;
  if (req.file.size > maxBytes) {
    throw ApiError.badRequest(`Fichier trop volumineux (limite : ${req.uploadSettings?.maxFileSizeMb ?? 20} Mo)`);
  }

  const subDir = isImage(req.file.mimetype) ? 'images' : 'documents';
  const filename = generatedFilename(req.file.originalname);
  const { key } = await storage.save(req.file.buffer, { subDir, filename, mimeType: req.file.mimetype });

  res.status(201).json({
    success: true,
    data: {
      fileName: req.file.originalname,
      fileUrl: storage.publicUrl(req, key),
      storageKey: key,
      mimeType: req.file.mimetype,
      fileSize: req.file.size,
      messageType: messageTypeForMime(req.file.mimetype),
    },
  });
});

const uploadAudio = asyncHandler(async (req, res) => {
  if (!req.file) throw ApiError.badRequest('Aucun fichier audio fourni');

  const filename = generatedFilename(req.file.originalname || 'message-vocal.webm');
  const { key } = await storage.save(req.file.buffer, { subDir: 'audio', filename, mimeType: req.file.mimetype });

  res.status(201).json({
    success: true,
    data: {
      fileName: req.file.originalname || 'message-vocal.webm',
      fileUrl: storage.publicUrl(req, key),
      storageKey: key,
      mimeType: req.file.mimetype,
      fileSize: req.file.size,
      messageType: 'AUDIO',
    },
  });
});

const uploadAvatar = asyncHandler(async (req, res) => {
  if (!req.file) throw ApiError.badRequest('Aucun fichier fourni');

  const filename = generatedFilename(req.file.originalname);
  const { key } = await storage.save(req.file.buffer, { subDir: 'avatars', filename, mimeType: req.file.mimetype });
  const user = await prisma.user.update({ where: { id: req.user.id }, data: { avatar: storage.publicUrl(req, key) } });

  res.status(201).json({ success: true, data: toPublicUser(user) });
});

module.exports = { uploadFile, uploadAudio, uploadAvatar };
