import { z } from 'zod';
import { ApiError } from '@/db/clients/base';
import { logService } from '@/services/logging';
import type { LogContext } from '@/services/logging/contracts';

export type ErrorCode =
  | 'CONFIGURATION'  // missing env vars
  | 'NETWORK'        // statusCode === 0 / connection failure
  | 'API'            // upstream non-2xx
  | 'VALIDATION'     // Zod safeParse failure
  | 'NOT_FOUND'      // entity missing
  | 'UNKNOWN';

export class AppError extends Error {
  constructor(
    message: string,
    public code: ErrorCode,
    public statusCode: number = 500,
  ) {
    super(message);
    this.name = 'AppError';
  }
}

export const errorService = {
  /**
   * Maps a raw ApiError (from db/clients/base) into an AppError.
   * serviceName appears in the user-facing message — e.g. "Recipe service".
   * This is the ONLY place the 3-branch pattern (env-var / network / generic) lives.
   */
  mapApiError(error: ApiError, serviceName: string): AppError {
    if (error.message.includes('environment variable')) {
      return new AppError(
        `${serviceName} is not configured. Please contact support.`,
        'CONFIGURATION',
      );
    }
    if (error.statusCode === 0) {
      return new AppError(
        `Unable to connect to ${serviceName}. Please try again later.`,
        'NETWORK',
        503,
      );
    }
    return new AppError(
      `${serviceName} returned an error. Please try again.`,
      'API',
      error.statusCode ?? 500,
    );
  },

  /**
   * Turns any error into a well-shaped Next.js Response.
   * Used as the single catch handler in every API route.
   * defaultStatus: 400 for mutation routes (POST/PATCH/DELETE), 500 for reads (GET).
   */
  handleApiError(error: unknown, defaultStatus: number = 500, context: LogContext = {}): Response {
    if (error instanceof z.ZodError) {
      logService.logError({
        source: 'ErrorService',
        message: 'ValidationError',
        error,
        context: {
          ...context,
          details: error.issues.map((validationError) => ({
            path: validationError.path.join('.'),
            message: validationError.message,
          })),
        },
      });
      return Response.json(
        {
          success: false,
          error: 'Validation failed',
          details: error.issues.map((e) => ({
            path: e.path.join('.'),
            message: e.message,
          })),
        },
        { status: 400 },
      );
    }
    if (error instanceof AppError) {
      logService.logError({
        source: 'ErrorService',
        message: 'AppError',
        error,
        context: {
          ...context,
          code: error.code,
          statusCode: error.statusCode,
        },
      });
      return Response.json({ success: false, error: error.message }, { status: error.statusCode });
    }
    const message = error instanceof Error ? error.message : String(error);
    logService.logError({
      source: 'ErrorService',
      message: 'UnhandledError',
      error,
      context,
    });
    return Response.json({ success: false, error: message }, { status: defaultStatus });
  },
};
