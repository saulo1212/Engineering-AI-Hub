import { describe, expect, it } from 'vitest';
import { correlationIdOf, InvalidJobPayloadError, processDemoEcho } from './demo-echo.processor.js';

const validPayload = {
  correlationId: 'corr-12345678',
  requestedByUserId: '0190a000-0000-7000-8000-000000000012',
  message: '  ping  ',
};

describe('processDemoEcho', () => {
  it('echoes the trimmed message deterministically', () => {
    const now = new Date('2026-12-04T12:00:00Z');
    expect(processDemoEcho(validPayload, now)).toEqual({
      echoed: 'ping',
      processedAt: '2026-12-04T12:00:00.000Z',
    });
  });

  it.each([
    null,
    {},
    { ...validPayload, requestedByUserId: 'not-a-uuid' },
    { ...validPayload, message: '' },
  ])('rejects invalid payload %#', (payload) => {
    expect(() => processDemoEcho(payload)).toThrow(InvalidJobPayloadError);
  });
});

describe('correlationIdOf', () => {
  it('returns the correlation ID only when it is valid', () => {
    expect(correlationIdOf(validPayload)).toBe('corr-12345678');
    expect(correlationIdOf({ correlationId: 'x' })).toBeUndefined();
  });
});
