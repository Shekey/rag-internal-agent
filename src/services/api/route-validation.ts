import { z } from 'zod';
import { NextRequest, NextResponse } from 'next/server';
import { errorService } from '@/services/error';
import { authenticateRequest, type AuthUser } from './auth';
import { setAuthCookies } from '@/services/token';
import { logService } from '@/services/logging';

/**
 * Next.js route context with params
 */
interface RouteContext {
  params: Promise<Record<string, string>>;
}

/**
 * Auth policy for route
 */
type AuthPolicy = 'public' | 'private';

/**
 * Configuration for validated route handlers
 */
interface RouteConfig<
  TParams extends z.ZodType = z.ZodType,
  TQuery extends z.ZodType = z.ZodType,
  TBody extends z.ZodType = z.ZodType,
> {
  auth?: AuthPolicy;
  params?: TParams;
  query?: TQuery;
  body?: TBody;
}

/**
 * Validated inputs passed to the route handler
 */
interface ValidatedInputs<
  TParams extends z.ZodType,
  TQuery extends z.ZodType,
  TBody extends z.ZodType,
> {
  params: z.infer<TParams>;
  query: z.infer<TQuery>;
  body: z.infer<TBody>;
  user: AuthUser | null;
  request: NextRequest;
}

/**
 * Route handler function that receives validated inputs
 */
type ValidatedRouteHandler<
  TParams extends z.ZodType,
  TQuery extends z.ZodType,
  TBody extends z.ZodType,
> = (inputs: ValidatedInputs<TParams, TQuery, TBody>) => Promise<Response>;

/**
 * Parses query parameters from URL searchParams into a plain object
 */
function parseQueryParams(searchParams: URLSearchParams): Record<string, string | string[]> {
  const query: Record<string, string | string[]> = {};

  searchParams.forEach((value, key) => {
    const existing = query[key];
    if (existing) {
      query[key] = Array.isArray(existing) ? [...existing, value] : [existing, value];
    } else {
      query[key] = value;
    }
  });

  return query;
}

/**
 * Creates a validated route handler that validates params, query, and body before execution,
 * then checks auth requirements, then executes the handler.
 *
 * Flow: validate -> authorize -> execute
 *
 * @example
 * ```typescript
 * // Private route with validation
 * export const POST = createValidatedRouteHandler({
 *   auth: 'private',
 *   body: CreateTodoSchema,
 * }, async ({ body, user }) => {
 *   const todo = await createTodo({ ...body, userId: user!.userId });
 *   return Response.json({ success: true, data: todo }, { status: 201 });
 * });
 *
 * // Public route
 * export const POST = createValidatedRouteHandler({
 *   auth: 'public',
 *   body: LoginSchema,
 * }, async ({ body }) => {
 *   const user = await login(body);
 *   return Response.json({ success: true, data: user });
 * });
 * ```
 */
export function createValidatedRouteHandler<
  TParams extends z.ZodType = z.ZodVoid,
  TQuery extends z.ZodType = z.ZodVoid,
  TBody extends z.ZodType = z.ZodVoid,
>(
  config: RouteConfig<TParams, TQuery, TBody>,
  handler: ValidatedRouteHandler<TParams, TQuery, TBody>,
) {
  return async (
    request: NextRequest,
    context: RouteContext,
  ): Promise<Response> => {
    const routeContext = {
      method: request.method,
      path: request.nextUrl.pathname,
    };

    try {
      // Step 1: Parse and validate params
      const rawParams = await context.params;
      const params = config.params ? config.params.parse(rawParams) : undefined;

      // Step 2: Parse and validate query
      const { searchParams } = new URL(request.url);
      const rawQuery = parseQueryParams(searchParams);
      const query = config.query ? config.query.parse(rawQuery) : undefined;

      // Step 3: Parse and validate body (only if schema provided)
      let body: z.infer<TBody> | undefined;
      if (config.body) {
        const rawBody = await request.json();
        body = config.body.parse(rawBody);
      }

      // Step 4: Authenticate request
      const authPolicy = config.auth || 'private'; // Default to private for security
      const { user, rotatedTokens } = await authenticateRequest(request);

      // Step 5: Check auth requirements
      if (authPolicy === 'private' && !user) {
        logService.logError({
          source: 'RouteValidation',
          message: 'UnauthorizedRequest',
          context: routeContext,
        });
        return Response.json({ success: false, error: 'Unauthorized' }, { status: 401 });
      }

      // Step 6: Call handler with validated inputs and user context
      const response = await logService.logDuration({
        source: 'RouteValidation',
        operation: `${request.method} ${request.nextUrl.pathname}`,
        context: routeContext,
        promise: handler({
          params: params as z.infer<TParams>,
          query: query as z.infer<TQuery>,
          body: body as z.infer<TBody>,
          user,
          request,
        }),
      });

      // Step 7: Set rotated tokens if any (refresh happened)
      if (rotatedTokens && response instanceof Response) {
        const nextResponse = new NextResponse(response.body, response);
        setAuthCookies(nextResponse, rotatedTokens);
        return nextResponse;
      }

      return response;
    } catch (error) {
      // Let errorService handle ZodError and other errors uniformly
      return errorService.handleApiError(error, 400, routeContext);
    }
  };
}

/**
 * Helper to validate body only (common for POST/PATCH routes)
 */
export function validateBody<T extends z.ZodType>(
  schema: T,
  handler: (body: z.infer<T>, user: AuthUser | null, request: NextRequest) => Promise<Response>,
  auth: AuthPolicy = 'private',
) {
  return createValidatedRouteHandler({ auth, body: schema }, async ({ body, user, request }) => handler(body, user, request));
}

/**
 * Helper to validate query only (common for GET routes)
 */
export function validateQuery<T extends z.ZodType>(
  schema: T,
  handler: (query: z.infer<T>, user: AuthUser | null, request: NextRequest) => Promise<Response>,
  auth: AuthPolicy = 'private',
) {
  return createValidatedRouteHandler({ auth, query: schema }, async ({ query, user, request }) => handler(query, user, request));
}

/**
 * Helper to validate params only (common for dynamic routes like [id])
 */
export function validateParams<T extends z.ZodType>(
  schema: T,
  handler: (params: z.infer<T>, user: AuthUser | null, request: NextRequest) => Promise<Response>,
  auth: AuthPolicy = 'private',
) {
  return createValidatedRouteHandler({ auth, params: schema }, async ({ params, user, request }) => handler(params, user, request));
}
