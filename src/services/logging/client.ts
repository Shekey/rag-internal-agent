import type { LogContext, LogLevel, LogSource } from '@/services/logging/contracts';

export interface ClientLogInput {
  source: LogSource;
  message: string;
  context?: LogContext;
  level?: LogLevel;
}

/**
 * Sends structured client logs to the private logging API route.
 */
export async function sendClientLog(input: ClientLogInput): Promise<void> {
  const payload = {
    level: input.level ?? 'error',
    source: input.source,
    message: input.message,
    context: input.context,
    timestamp: new Date().toISOString(),
  };

  try {
    await fetch('/api/logs', {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify(payload),
      keepalive: true,
    });
  } catch {
    return;
  }
}
