import { describe, expect, it } from 'vitest';
import { isValidCorrelationId } from './errors.js';

describe('isValidCorrelationId', () => {
  it.each(['0f8fad5b-d9cb-469f-a165-70867728950e', 'req_12345678'])('accepts %s', (value) => {
    expect(isValidCorrelationId(value)).toBe(true);
  });

  it.each(['', 'short', 'has space inside', '<script>alert(1)</script>', 'a'.repeat(129), 42])(
    'rejects %s',
    (value) => {
      expect(isValidCorrelationId(value)).toBe(false);
    },
  );
});
