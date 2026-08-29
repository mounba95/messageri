const http = require('http');
const app = require('./app');
const env = require('./config/env');
const prisma = require('./config/prisma');
const { initSocket } = require('./socket');
const { startRetentionJob } = require('./jobs/retention.job');

const server = http.createServer(app);
initSocket(server);
startRetentionJob();

// Au démarrage, aucun socket n'est encore connecté (la liste en mémoire des
// connexions actives repart de zéro) : tout utilisateur resté "ONLINE" en
// base suite à un arrêt brutal du serveur précédent (pas de déconnexion
// propre) doit être remis à OFFLINE, sinon son statut reste figé jusqu'à
// sa prochaine reconnexion/déconnexion.
async function resetStalePresence() {
  const { count } = await prisma.user.updateMany({ where: { status: 'ONLINE' }, data: { status: 'OFFLINE' } });
  if (count) console.log(`[presence] ${count} statut(s) "en ligne" périmé(s) réinitialisés`);
}

resetStalePresence()
  .catch((err) => console.error('[presence] erreur de réinitialisation:', err))
  .finally(() => {
    server.listen(env.port, () => {
      console.log(`API + Socket.IO démarrés sur http://localhost:${env.port} (env: ${env.nodeEnv})`);
    });
  });

process.on('unhandledRejection', (err) => {
  console.error('Unhandled rejection:', err);
});
