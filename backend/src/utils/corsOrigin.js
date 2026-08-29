const env = require('../config/env');

// Autorise CLIENT_URL(S) configurés + localhost de dev + n'importe quel
// sous-domaine ngrok (utile en test : l'URL ngrok peut différer de celle
// notée dans .env si le tunnel a été relancé sans mettre à jour .env).
const NGROK_ORIGIN_RE = /^https:\/\/[a-z0-9-]+\.ngrok-free\.app$/i;

function isAllowedOrigin(origin) {
  if (!origin) return true; // curl, health checks, requêtes serveur-à-serveur
  if (env.clientUrls.includes(origin)) return true;
  return NGROK_ORIGIN_RE.test(origin);
}

// Signature compatible à la fois avec `cors` (npm) et l'option `cors.origin`
// de Socket.IO.
function corsOriginValidator(origin, callback) {
  if (isAllowedOrigin(origin)) return callback(null, true);
  console.warn('[CORS] origine refusée:', origin);
  callback(new Error('Origine non autorisée par CORS'));
}

module.exports = { isAllowedOrigin, corsOriginValidator };
