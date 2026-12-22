import { api, unwrap } from '#lib/api/client.ts';
import type { ApiResponse } from '#lib/api/types.ts';

export type Evidence = ApiResponse<'/api/links/{ref}/evidence', 'get'>;

export const getEvidence = (ref: string, query: { from?: string } = {}) =>
	unwrap(api.GET('/api/links/{ref}/evidence', { params: { path: { ref }, query } }));
