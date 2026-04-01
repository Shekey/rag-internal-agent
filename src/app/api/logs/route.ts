import { createValidatedRouteHandler } from '@/services/api/route-validation';
import { logService } from '@/services/logging';
import { LogPayloadSchema } from '@/services/logging/contracts';

export const POST = createValidatedRouteHandler(
  {
    auth: 'private',
    body: LogPayloadSchema,
  },
  async ({ body, user, request }) => {
    const baseContext = {
      ...body.context,
      userId: user?.userId ?? null,
      path: request.nextUrl.pathname,
      method: request.method,
      timestamp: body.timestamp ?? new Date().toISOString(),
      channel: 'client',
    };

    if (body.level === 'fatal') {
      logService.logFatal({
        source: body.source,
        message: body.message,
        context: baseContext,
      });
    } else if (body.level === 'error') {
      logService.logError({
        source: body.source,
        message: body.message,
        context: baseContext,
      });
    } else {
      logService.logInfo({
        source: body.source,
        message: body.message,
        context: {
          ...baseContext,
          level: body.level,
        },
      });
    }

    return NextResponse.json({ success: true, data: { accepted: true } }, { status: 202 });
  }
);
