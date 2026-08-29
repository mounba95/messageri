const prisma = require('../config/prisma');
const env = require('../config/env');

const CACHE_TTL_MS = 30 * 1000;
let cache = null;
let cachedAt = 0;

const DEFAULTS = {
  id: 'default',
  maxFileSizeMb: env.maxFileSizeMb,
  allowedFileTypes: 'jpg,jpeg,png,webp,pdf,doc,docx,xls,xlsx,ppt,pptx,zip',
  messageRetentionDays: null,
  notificationsEnabled: true,
};

// Les paramètres sont modifiés rarement (back-office admin) mais lus à chaque
// upload : on les met en cache quelques secondes pour éviter une requête DB
// systématique sans pour autant nécessiter un redémarrage du serveur.
async function getCachedSettings() {
  const now = Date.now();
  if (cache && now - cachedAt < CACHE_TTL_MS) return cache;

  const settings = await prisma.appSettings.findUnique({ where: { id: 'default' } });
  cache = settings || DEFAULTS;
  cachedAt = now;
  return cache;
}

function invalidateCache() {
  cache = null;
}

module.exports = { getCachedSettings, invalidateCache };
