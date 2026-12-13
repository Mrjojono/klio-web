import { api, unwrap } from '#lib/api/client.ts';
import type { AuditQuery } from './types.ts';

export const listAudit = (query: Partial<AuditQuery> = {}) =>
	unwrap(api.GET('/api/audit', { params: { query: query as AuditQuery } }));

export const getAuditProof = (id: string) => unwrap(api.GET('/api/audit/{id}/proof', { params: { path: { id } } }));
