import { api, unwrap } from '#lib/api/client.ts';
import type { SecurityEventQuery } from './types.ts';

export const checkUrl = (url: string, screenshot = false) =>
	unwrap(api.POST('/api/check', { body: { url, screenshot } }));

export const listSecurityEvents = (query: Partial<SecurityEventQuery> = {}) =>
	unwrap(api.GET('/api/security/events', { params: { query: query as SecurityEventQuery } }));

export const getSecuritySummary = (days = 7) =>
	unwrap(api.GET('/api/security/summary', { params: { query: { days } as never } }));
