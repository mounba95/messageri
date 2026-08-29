const prisma = require('../config/prisma');
const settingsService = require('../services/settings.service');
const storage = require('../storage');

const ONE_DAY_MS = 24 * 60 * 60 * 1000;

// Supprime définitivement (message + pièces jointes en base ET sur disque)
// les messages plus vieux que la durée de conservation définie par l'admin.
// Ne fait rien si `messageRetentionDays` est vide (conservation illimitée).
async function purgeExpiredMessages() {
  const settings = await settingsService.getCachedSettings();
  if (settings.messageRetentionDays == null) return;

  const cutoff = new Date(Date.now() - settings.messageRetentionDays * ONE_DAY_MS);

  const expired = await prisma.message.findMany({
    where: { createdAt: { lt: cutoff } },
    include: { attachments: true },
  });

  if (expired.length === 0) return;

  for (const message of expired) {
    for (const attachment of message.attachments) {
      if (attachment.storageKey) await storage.remove(attachment.storageKey).catch(() => {});
    }
  }

  const { count } = await prisma.message.deleteMany({ where: { id: { in: expired.map((m) => m.id) } } });
  console.log(`[retention] ${count} message(s) purgé(s) (antérieurs à ${settings.messageRetentionDays} jour(s))`);
}

function startRetentionJob() {
  // Premier passage peu après le démarrage, puis toutes les 24h.
  setTimeout(() => purgeExpiredMessages().catch((err) => console.error('[retention] erreur:', err)), 60 * 1000);
  setInterval(() => purgeExpiredMessages().catch((err) => console.error('[retention] erreur:', err)), ONE_DAY_MS);
}

module.exports = { startRetentionJob, purgeExpiredMessages };
