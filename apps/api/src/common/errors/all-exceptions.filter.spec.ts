import { HttpStatus, NotFoundException } from '@nestjs/common';
import { ThrottlerException } from '@nestjs/throttler';
import { describe, expect, it } from 'vitest';
import { AllExceptionsFilter } from './all-exceptions.filter.js';
import { AppError } from './app-error.js';

describe('AllExceptionsFilter.normalize', () => {
  const filter = new AllExceptionsFilter();

  it('maps typed application errors including validation issues', () => {
    const result = filter.normalize(
      AppError.validation([{ path: 'email', message: 'Invalid' }]),
      'corr-12345',
    );
    expect(result.status).toBe(HttpStatus.BAD_REQUEST);
    expect(result.body.error).toEqual({
      code: 'VALIDATION_FAILED',
      message: 'Dados de entrada inválidos.',
      correlationId: 'corr-12345',
      issues: [{ path: 'email', message: 'Invalid' }],
    });
  });

  it('never leaks internal error messages', () => {
    const result = filter.normalize(
      new Error('connection to db at 10.0.0.5 failed: password=xyz'),
      'corr-12345',
    );
    expect(result.status).toBe(HttpStatus.INTERNAL_SERVER_ERROR);
    expect(result.body.error.code).toBe('INTERNAL_ERROR');
    expect(JSON.stringify(result.body)).not.toContain('password');
  });

  it('maps framework HTTP exceptions to safe messages', () => {
    const result = filter.normalize(
      new NotFoundException('Cannot GET /internal/path'),
      'corr-12345',
    );
    expect(result.status).toBe(HttpStatus.NOT_FOUND);
    expect(result.body.error.message).toBe('Recurso não encontrado.');
  });

  it('maps rate limiting errors', () => {
    const result = filter.normalize(new ThrottlerException(), 'corr-12345');
    expect(result.status).toBe(HttpStatus.TOO_MANY_REQUESTS);
    expect(result.body.error.code).toBe('RATE_LIMITED');
  });
});
