import { describe, expect, it } from 'vitest';
import { initials, fullName, formatMessageTime } from './format';

describe('initials', () => {
  it('combine la première lettre du prénom et du nom en majuscules', () => {
    expect(initials('amadou', 'diallo')).toBe('AD');
  });

  it('gère un prénom ou nom manquant sans planter', () => {
    expect(initials(undefined, 'diallo')).toBe('D');
    expect(initials('amadou', undefined)).toBe('A');
    expect(initials(undefined, undefined)).toBe('');
  });
});

describe('fullName', () => {
  it('concatène prénom et nom', () => {
    expect(fullName({ firstName: 'Fatoumata', lastName: 'Keita' })).toBe('Fatoumata Keita');
  });

  it('renvoie une chaîne vide si aucun utilisateur', () => {
    expect(fullName(null)).toBe('');
    expect(fullName(undefined)).toBe('');
  });
});

describe('formatMessageTime', () => {
  it('formate une date en HH:mm', () => {
    const date = new Date('2026-08-28T14:05:00');
    expect(formatMessageTime(date)).toBe('14:05');
  });
});
