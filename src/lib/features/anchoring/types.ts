import type { ApiResponse } from '#lib/api/types.ts';

export type AnchorPage = ApiResponse<'/api/anchors', 'get'>;
export type Anchor = AnchorPage['items'][number];
export type Registry = Extract<ApiResponse<'/api/security/registry', 'get'>, { configured: true }>;
