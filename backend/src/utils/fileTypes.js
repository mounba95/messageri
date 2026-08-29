const IMAGE_TYPES = ['image/jpeg', 'image/png', 'image/webp'];

const AUDIO_TYPES = ['audio/webm', 'audio/ogg', 'audio/mpeg', 'audio/mp4', 'audio/wav', 'audio/x-m4a'];

const DOCUMENT_TYPES = [
  'application/pdf',
  'application/msword',
  'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
  'application/vnd.ms-excel',
  'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
  'application/vnd.ms-powerpoint',
  'application/vnd.openxmlformats-officedocument.presentationml.presentation',
  'application/zip',
  'application/x-zip-compressed',
];

function isImage(mimeType) {
  return IMAGE_TYPES.includes(mimeType);
}

function isAudio(mimeType) {
  return AUDIO_TYPES.includes(mimeType) || mimeType?.startsWith('audio/');
}

function messageTypeForMime(mimeType) {
  if (isImage(mimeType)) return 'IMAGE';
  if (isAudio(mimeType)) return 'AUDIO';
  return 'FILE';
}

function humanFileSize(bytes) {
  if (bytes < 1024) return `${bytes} o`;
  const units = ['Ko', 'Mo', 'Go'];
  let value = bytes / 1024;
  let unitIndex = 0;
  while (value >= 1024 && unitIndex < units.length - 1) {
    value /= 1024;
    unitIndex += 1;
  }
  return `${value.toFixed(1)} ${units[unitIndex]}`;
}

module.exports = { IMAGE_TYPES, AUDIO_TYPES, DOCUMENT_TYPES, isImage, isAudio, messageTypeForMime, humanFileSize };
