import type { ApiErrorResponse, ApiSuccessResponse } from '@ezzance/types';

export class ApiClientError extends Error {
  constructor(
    message: string,
    readonly statusCode: number,
    readonly code: string,
    readonly details?: unknown,
  ) {
    super(message);
    this.name = 'ApiClientError';
  }
}

export interface ApiClientOptions {
  baseUrl: string;
  /** Extra fetch init (e.g. headers forwarded during server rendering). */
  init?: RequestInit;
}

export interface RequestOptions extends Omit<RequestInit, 'body'> {
  body?: unknown;
  query?: Record<string, string | number | boolean | undefined>;
}

/**
 * Thin typed fetch wrapper for the Ezzance REST API.
 * Auth uses HTTP-only cookies, so `credentials: 'include'` is always set.
 */
export function createApiClient({ baseUrl, init }: ApiClientOptions) {
  const root = baseUrl.replace(/\/+$/, '');

  async function request<T>(
    path: string,
    options: RequestOptions = {},
  ): Promise<ApiSuccessResponse<T>> {
    const { body, query, headers, ...rest } = options;
    const url = new URL(`${root}${path.startsWith('/') ? path : `/${path}`}`);
    for (const [key, value] of Object.entries(query ?? {})) {
      if (value !== undefined) url.searchParams.set(key, String(value));
    }

    let response: Response;
    try {
      response = await fetch(url, {
        credentials: 'include',
        ...init,
        ...rest,
        headers: {
          Accept: 'application/json',
          ...(body !== undefined ? { 'Content-Type': 'application/json' } : {}),
          ...(init?.headers as Record<string, string> | undefined),
          ...(headers as Record<string, string> | undefined),
        },
        body: body !== undefined ? JSON.stringify(body) : undefined,
      });
    } catch {
      throw new ApiClientError('Unable to reach the server', 0, 'NETWORK_ERROR');
    }

    if (response.status === 204) {
      return { success: true, message: 'OK', data: undefined as T };
    }

    const payload = (await response.json().catch(() => null)) as
      ApiSuccessResponse<T> | ApiErrorResponse | null;

    if (!response.ok || !payload || payload.success === false) {
      const error = payload && payload.success === false ? payload.error : undefined;
      throw new ApiClientError(
        error?.message ?? 'Something went wrong',
        response.status,
        error?.code ?? 'UNKNOWN_ERROR',
        error?.details,
      );
    }
    return payload;
  }

  return {
    get: <T>(path: string, options?: RequestOptions) =>
      request<T>(path, { ...options, method: 'GET' }),
    post: <T>(path: string, body?: unknown, options?: RequestOptions) =>
      request<T>(path, { ...options, method: 'POST', body }),
    patch: <T>(path: string, body?: unknown, options?: RequestOptions) =>
      request<T>(path, { ...options, method: 'PATCH', body }),
    delete: <T>(path: string, options?: RequestOptions) =>
      request<T>(path, { ...options, method: 'DELETE' }),
  };
}

export type ApiClient = ReturnType<typeof createApiClient>;
