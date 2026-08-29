require('dotenv').config();

const env = {
  port: process.env.PORT || 4000,
  nodeEnv: process.env.NODE_ENV || 'development',
  databaseUrl: process.env.DATABASE_URL,
  jwtSecret: process.env.JWT_SECRET,
  jwtExpiresIn: process.env.JWT_EXPIRES_IN || '7d',
  clientUrl: process.env.CLIENT_URL || 'http://localhost:5173',
  // Toutes les origines autorisées en CORS : CLIENT_URL (support de plusieurs
  // valeurs séparées par des virgules, ex. lien ngrok + localhost) + le
  // localhost de dev toujours inclus, pour ne jamais se retrouver bloqué en
  // basculant entre le lien de test et l'accès local.
  clientUrls: Array.from(
    new Set(
      [...(process.env.CLIENT_URL || '').split(',').map((u) => u.trim()).filter(Boolean), 'http://localhost:5173']
    )
  ),
  uploadDir: process.env.UPLOAD_DIR || 'uploads',
  maxFileSizeMb: Number(process.env.MAX_FILE_SIZE_MB || 20),

  // Stockage des fichiers : 'local' (disque, par défaut) ou 's3' (S3/MinIO).
  // Voir src/storage/ — un seul point de bascule, le reste de l'app ne
  // manipule que des clés (`key`) et des URLs publiques.
  storageDriver: process.env.STORAGE_DRIVER || 'local',
  s3: {
    bucket: process.env.S3_BUCKET,
    region: process.env.S3_REGION || 'eu-west-1',
    endpoint: process.env.S3_ENDPOINT || undefined, // ex: http://localhost:9000 pour MinIO
    forcePathStyle: process.env.S3_FORCE_PATH_STYLE === 'true', // requis par MinIO
    accessKeyId: process.env.S3_ACCESS_KEY_ID,
    secretAccessKey: process.env.S3_SECRET_ACCESS_KEY,
    publicUrl: process.env.S3_PUBLIC_URL || undefined, // ex: CDN devant le bucket
  },
};

if (!env.jwtSecret) {
  console.warn('[WARN] JWT_SECRET manquant dans .env — utilisez une valeur sûre en production.');
}

module.exports = env;
