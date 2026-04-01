import { z } from 'zod';

export const LOG_LEVELS = ['debug', 'info', 'warn', 'error', 'fatal'] as const;
export const LOG_SOURCES = [
  'ApiRoute',
  'RouteValidation',
  'AuthService',
  'FeatureAction',
  'ErrorService',
  'ClientApp',
  'Unknown',
] as const;

export type LogLevel = (typeof LOG_LEVELS)[number];
export type LogSource = (typeof LOG_SOURCES)[number];

export interface LogContext {
  [key: string]: unknown;
}

export interface LogPayload {
  level: LogLevel;
  source: LogSource;
  message: string;
  context?: LogContext;
  timestamp?: string;
}

export const LogLevelSchema = z.enum(LOG_LEVELS);
export const LogSourceSchema = z.enum(LOG_SOURCES);
export const LogPayloadSchema = z.object({
  level: LogLevelSchema,
  source: LogSourceSchema,
  message: z.string().min(1).max(1000),
  context: z.record(z.string(), z.unknown()).optional(),
  timestamp: z.string().datetime().optional(),
});
