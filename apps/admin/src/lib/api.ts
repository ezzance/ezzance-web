import { createApiClient } from '@ezzance/api-client';

const baseUrl = process.env.NEXT_PUBLIC_API_URL ?? 'http://localhost:4000/api/v1';

/** Single API client instance. NEXT_PUBLIC_* values are public - never put secrets here. */
export const api = createApiClient({ baseUrl });
