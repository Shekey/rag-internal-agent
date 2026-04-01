// Base HTTP Client

export class ApiError extends Error {
  constructor(
    message: string,
    public statusCode?: number,
    public responseBody?: unknown
  ) {
    super(message);
    this.name = 'ApiError';
  }
}

export interface ApiResult<T> {
  data?: T;
  error?: ApiError;
}

interface ExecuteOptions {
  method?: 'GET' | 'POST' | 'PUT' | 'DELETE';
  body?: unknown;
}

export function createApiClient(baseUrl: string, defaultHeaders: Record<string, string>) {
  return {
    async execute<T>(path: string, options: ExecuteOptions = {}): Promise<ApiResult<T>> {
      const fullUrl = `${baseUrl}${path}`;

      try {
        const response = await fetch(fullUrl, {
          method: options.method || 'GET',
          headers: {
            'Content-Type': 'application/json',
            ...defaultHeaders,
          },
          body: options.body ? JSON.stringify(options.body) : undefined,
        });

        if (!response.ok) {
          const errorBody = await response.text().catch(() => 'Unable to parse error response');
          return {
            error: new ApiError(
              `API request failed: ${response.statusText}`,
              response.status,
              errorBody
            ),
          };
        }

        const data = await response.json();
        return { data: data as T };
      } catch (error) {
        if (error instanceof Error) {
          return {
            error: new ApiError(`Network error: ${error.message}`, 0),
          };
        }
        return {
          error: new ApiError('Unknown error occurred', 0),
        };
      }
    },
  };
}
