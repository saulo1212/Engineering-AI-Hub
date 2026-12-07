import type { ApiErrorCode } from '@eah/contracts';
import { HttpStatus } from '@nestjs/common';

export interface AppErrorIssue {
  readonly path: string;
  readonly message: string;
}

/**
 * Typed application error. The message is safe to show to API clients and must not
 * include secrets or internal details. Use the static factories for common cases.
 */
export class AppError extends Error {
  constructor(
    readonly code: ApiErrorCode,
    readonly status: HttpStatus,
    message: string,
    readonly issues?: readonly AppErrorIssue[],
  ) {
    super(message);
    this.name = 'AppError';
  }

  static unauthenticated(): AppError {
    return new AppError('UNAUTHENTICATED', HttpStatus.UNAUTHORIZED, 'Autenticação necessária.');
  }

  static forbidden(message = 'Você não possui permissão para esta operação.'): AppError {
    return new AppError('FORBIDDEN', HttpStatus.FORBIDDEN, message);
  }

  static notFound(resource = 'Recurso'): AppError {
    return new AppError('NOT_FOUND', HttpStatus.NOT_FOUND, `${resource} não encontrado.`);
  }

  static conflict(message: string): AppError {
    return new AppError('CONFLICT', HttpStatus.CONFLICT, message);
  }

  static featureUnavailable(message: string): AppError {
    return new AppError('FEATURE_UNAVAILABLE', HttpStatus.NOT_FOUND, message);
  }

  static serviceUnavailable(message: string): AppError {
    return new AppError('SERVICE_UNAVAILABLE', HttpStatus.SERVICE_UNAVAILABLE, message);
  }

  static validation(issues: readonly AppErrorIssue[]): AppError {
    return new AppError(
      'VALIDATION_FAILED',
      HttpStatus.BAD_REQUEST,
      'Dados de entrada inválidos.',
      issues,
    );
  }
}
