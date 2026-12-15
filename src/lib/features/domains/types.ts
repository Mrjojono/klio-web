import type { ApiResponse } from '#lib/api/types.ts';

export type Domain = ApiResponse<'/api/domains', 'get'>['items'][number];
