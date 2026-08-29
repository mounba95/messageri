import { FileText, FileSpreadsheet, FileArchive, Presentation, File } from 'lucide-react';

export function humanFileSize(bytes) {
  if (!bytes && bytes !== 0) return '';
  if (bytes < 1024) return `${bytes} o`;
  const units = ['Ko', 'Mo', 'Go'];
  let value = bytes / 1024;
  let i = 0;
  while (value >= 1024 && i < units.length - 1) {
    value /= 1024;
    i += 1;
  }
  return `${value.toFixed(1)} ${units[i]}`;
}

export function iconForMime(mimeType = '') {
  if (mimeType.includes('pdf')) return FileText;
  if (mimeType.includes('word')) return FileText;
  if (mimeType.includes('sheet') || mimeType.includes('excel')) return FileSpreadsheet;
  if (mimeType.includes('presentation') || mimeType.includes('powerpoint')) return Presentation;
  if (mimeType.includes('zip')) return FileArchive;
  return File;
}

export function labelForMime(mimeType = '') {
  if (mimeType.includes('pdf')) return 'PDF';
  if (mimeType.includes('word')) return 'Document Word';
  if (mimeType.includes('sheet') || mimeType.includes('excel')) return 'Feuille Excel';
  if (mimeType.includes('presentation') || mimeType.includes('powerpoint')) return 'Présentation';
  if (mimeType.includes('zip')) return 'Archive ZIP';
  return 'Fichier';
}
