const env = require('../config/env');
const localDriver = require('./localDriver');
const s3Driver = require('./s3Driver');

// Point de bascule unique entre stockage local et S3/MinIO. Le reste de
// l'application n'utilise jamais le driver directement : uniquement
// `storage.save()` (retourne une clé) et `storage.publicUrl()`.
const driver = env.storageDriver === 's3' ? s3Driver : localDriver;

if (env.storageDriver === 's3' && !env.s3.bucket) {
  console.warn('[storage] STORAGE_DRIVER=s3 mais S3_BUCKET est manquant dans .env');
}

module.exports = driver;
