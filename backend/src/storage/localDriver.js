const fs = require('fs');
const path = require('path');
const env = require('../config/env');

const baseUploadDir = path.resolve(process.cwd(), env.uploadDir);

async function save(buffer, { subDir, filename }) {
  const dir = path.join(baseUploadDir, subDir);
  fs.mkdirSync(dir, { recursive: true });
  fs.writeFileSync(path.join(dir, filename), buffer);
  return { key: `${subDir}/${filename}` };
}

// URL relative (pas de protocole/host) : chaque client la résout contre sa
// propre origine (localhost, tunnel ngrok, futur domaine de prod...). Une
// URL absolue construite depuis la requête de l'auteur de l'upload serait
// fausse pour tout destinataire accédant à l'app par une autre origine.
function publicUrl(req, key) {
  return `/uploads/${key}`;
}

async function remove(key) {
  await fs.promises.unlink(path.join(baseUploadDir, key)).catch(() => {});
}

module.exports = { save, publicUrl, remove, baseUploadDir };
