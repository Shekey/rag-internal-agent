import pino from 'pino';
import env from '@/env';
import type { LogContext, LogSource } from '@/services/logging/contracts';

const GCP_SEVERITY_MAP: Record<number, string> = {
  10: 'DEBUG',
  20: 'DEBUG',
  30: 'INFO',
  40: 'WARNING',
  50: 'ERROR',
  60: 'CRITICAL',
};

const SLOW_LOG_THRESHOLD_MS = 150;

function createLogger() {
  return pino({
    level: env.LOG_LEVEL ?? 'info',
    formatters: {
      level(label: string, level: number): Record<string, unknown> {
        return {
          level,
          levelLabel: label.toUpperCase(),
          severity: GCP_SEVERITY_MAP[level] ?? 'DEFAULT',
        };
      },
    },
  });
}

function createLogId(): string {
  return Math.random().toString(36).slice(2, 10);
}

function serializeError(error: unknown): Record<string, unknown> {
  if (error instanceof Error) {
    return {
      name: error.name,
      message: error.message,
      stack: error.stack,
    };
  }
  return { value: String(error) };
}

const logger = createLogger();

interface BaseLogInput {
  source: LogSource;
  message: string;
  context?: LogContext;
}

interface ErrorLogInput extends BaseLogInput {
  error?: unknown;
}

interface DurationLogInput<T> {
  source: LogSource;
  operation: string;
  promise: Promise<T>;
  context?: LogContext;
  thresholdMs?: number;
}

function logInfo(input: BaseLogInput): void {
  logger.info({
    logId: createLogId(),
    source: input.source,
    message: input.message,
    context: input.context,
  });
}

function logError(input: ErrorLogInput): void {
  logger.error({
    logId: createLogId(),
    source: input.source,
    message: input.message,
    context: input.context,
    error: input.error ? serializeError(input.error) : undefined,
  });
}

function logFatal(input: ErrorLogInput): void {
  logger.fatal({
    logId: createLogId(),
    source: input.source,
    message: input.message,
    context: input.context,
    error: input.error ? serializeError(input.error) : undefined,
  });
}

async function logDuration<T>(input: DurationLogInput<T>): Promise<T> {
  const startTimeMs = Date.now();
  try {
    const response = await input.promise;
    const durationMs = Date.now() - startTimeMs;
    const thresholdMs = input.thresholdMs ?? SLOW_LOG_THRESHOLD_MS;

    if (durationMs > thresholdMs) {
      logger.warn({
        logId: createLogId(),
        source: input.source,
        message: 'SlowRequest',
        context: {
          operation: input.operation,
          durationMs,
          thresholdMs,
          ...input.context,
        },
      });
    }

    return response;
  } catch (error) {
    logger.error({
      logId: createLogId(),
      source: input.source,
      message: 'OperationFailed',
      context: {
        operation: input.operation,
        ...input.context,
      },
      error: serializeError(error),
    });
    throw error;
  }
}

export const logService = {
  logInfo,
  logError,
  logFatal,
  logDuration,
  serializeError,
};
