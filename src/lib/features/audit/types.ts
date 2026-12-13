import type { ApiQuery, ApiResponse } from '#lib/api/types.ts';

export type AuditPage = ApiResponse<'/api/audit', 'get'>;
export type AuditEntry = AuditPage['items'][number];
export type AuditQuery = ApiQuery<'/api/audit', 'get'>;
export type AuditProof = ApiResponse<'/api/audit/{id}/proof', 'get'>;
