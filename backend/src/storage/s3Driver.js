// Driver S3 / MinIO — activé via STORAGE_DRIVER=s3 dans .env.
// Nécessite la dépendance @aws-sdk/client-s3 (voir package.json).
// Compatible MinIO en définissant S3_ENDPOINT + S3_FORCE_PATH_STYLE=true.
const env = require('../config/env');

let clientPromise;

async function getClient() {
  if (!clientPromise) {
    clientPromise = import('@aws-sdk/client-s3').then(
      ({ S3Client }) =>
        new S3Client({
          region: env.s3.region,
          endpoint: env.s3.endpoint,
          forcePathStyle: env.s3.forcePathStyle,
          credentials:
            env.s3.accessKeyId && env.s3.secretAccessKey
              ? { accessKeyId: env.s3.accessKeyId, secretAccessKey: env.s3.secretAccessKey }
              : undefined,
        })
    );
  }
  return clientPromise;
}

async function save(buffer, { subDir, filename, mimeType }) {
  const { PutObjectCommand } = await import('@aws-sdk/client-s3');
  const client = await getClient();
  const key = `${subDir}/${filename}`;

  await client.send(
    new PutObjectCommand({
      Bucket: env.s3.bucket,
      Key: key,
      Body: buffer,
      ContentType: mimeType,
    })
  );

  return { key };
}

function publicUrl(req, key) {
  if (env.s3.publicUrl) return `${env.s3.publicUrl.replace(/\/$/, '')}/${key}`;
  if (env.s3.endpoint) return `${env.s3.endpoint.replace(/\/$/, '')}/${env.s3.bucket}/${key}`;
  return `https://${env.s3.bucket}.s3.${env.s3.region}.amazonaws.com/${key}`;
}

async function remove(key) {
  const { DeleteObjectCommand } = await import('@aws-sdk/client-s3');
  const client = await getClient();
  await client.send(new DeleteObjectCommand({ Bucket: env.s3.bucket, Key: key })).catch(() => {});
}

module.exports = { save, publicUrl, remove };
