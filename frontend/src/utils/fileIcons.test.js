import { describe, expect, it } from 'vitest';
import { humanFileSize, labelForMime } from './fileIcons';

describe('humanFileSize', () => {
  it('affiche les octets tels quels sous 1024', () => {
    expect(humanFileSize(512)).toBe('512 o');
  });

  it('convertit en Ko', () => {
    expect(humanFileSize(2048)).toBe('2.0 Ko');
  });

  it('convertit en Mo', () => {
    expect(humanFileSize(5 * 1024 * 1024)).toBe('5.0 Mo');
  });

  it('gère une taille nulle', () => {
    expect(humanFileSize(0)).toBe('0 o');
  });
});

describe('labelForMime', () => {
  it('reconnaît un PDF', () => {
    expect(labelForMime('application/pdf')).toBe('PDF');
  });

  it('reconnaît un fichier Excel', () => {
    expect(labelForMime('application/vnd.openxmlformats-officedocument.spreadsheetml.sheet')).toBe('Feuille Excel');
  });

  it('retombe sur "Fichier" pour un type inconnu', () => {
    expect(labelForMime('application/octet-stream')).toBe('Fichier');
  });
});
