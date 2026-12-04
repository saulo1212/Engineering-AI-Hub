import { describe, expect, it } from 'vitest';
import { firstNameOf, formatRelativeTime, initialsOf } from './format';

describe('format helpers', () => {
  it('builds initials from first and last names', () => {
    expect(initialsOf('Rodrigo Souza')).toBe('RS');
    expect(initialsOf('Ana')).toBe('A');
    expect(initialsOf('  ')).toBe('?');
  });

  it('extracts the first name', () => {
    expect(firstNameOf('Rodrigo Souza')).toBe('Rodrigo');
  });

  it('formats relative time in Portuguese', () => {
    const now = new Date('2026-12-04T12:00:00Z');
    expect(formatRelativeTime('2026-12-04T11:42:00Z', now)).toBe('há 18 minutos');
  });
});
