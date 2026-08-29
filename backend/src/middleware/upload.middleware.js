const multer = require('multer');
const path = require('path');
const settingsService = require('../services/settings.service');
const asyncHandler = require('../utils/asyncHandler');

// Stockage en mémoire (buffer) quel que soit le driver final (disque local
// ou S3/MinIO) : le contrôleur décide où écrire via `storage.save()`
// (voir src/storage/index.js). Ça évite de dupliquer la logique
// diskStorage/S3 dans le middleware multer.
const memoryStorage = multer.memoryStorage();

// Charge les paramètres admin (types/taille autorisés) avant que multer ne
// traite le fichier, pour que fileFilter (synchrone) puisse s'en servir.
const attachUploadSettings = asyncHandler(async (req, res, next) => {
  req.uploadSettings = await settingsService.getCachedSettings();
  next();
});

// Plafond technique dur (multer a besoin d'une limite fixée à la construction).
// La limite réellement appliquée (paramétrable par l'admin) est vérifiée
// dynamiquement dans upload.controller.js à partir des AppSettings.
const HARD_MAX_SIZE_BYTES = 100 * 1024 * 1024;

function fileFilter(req, file, cb) {
  const allowedExts = (req.uploadSettings?.allowedFileTypes || '')
    .split(',')
    .map((e) => e.trim().toLowerCase())
    .filter(Boolean);
  const ext = path.extname(file.originalname).slice(1).toLowerCase();

  if (allowedExts.length && !allowedExts.includes(ext)) {
    return cb(new Error(`Type de fichier ".${ext}" non autorisé par les paramètres de la Direction`));
  }
  cb(null, true);
}

const upload = multer({
  storage: memoryStorage,
  fileFilter,
  limits: { fileSize: HARD_MAX_SIZE_BYTES },
});

const uploadAvatar = multer({
  storage: memoryStorage,
  fileFilter: (req, file, cb) => {
    if (!file.mimetype.startsWith('image/')) {
      return cb(new Error('Le fichier doit être une image'));
    }
    cb(null, true);
  },
  limits: { fileSize: 5 * 1024 * 1024 },
});

const uploadAudio = multer({
  storage: memoryStorage,
  fileFilter: (req, file, cb) => {
    if (!file.mimetype.startsWith('audio/')) {
      return cb(new Error('Le fichier doit être un enregistrement audio'));
    }
    cb(null, true);
  },
  limits: { fileSize: 15 * 1024 * 1024 },
});

module.exports = { upload, uploadAvatar, uploadAudio, attachUploadSettings };
