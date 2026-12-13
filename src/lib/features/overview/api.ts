import { api, unwrap } from '#lib/api/client.ts';
import type { OverviewQuery } from './types.ts';

export const getOverview = (query: Partial<OverviewQuery> = {}) =>
	unwrap(api.GET('/api/overview', { params: { query: query as OverviewQuery } }));

/** Périodes proposées dans la console (jours). */
export const RANGES = [
	{ value: '1', label: 'Last 24 hours' },
	{ value: '7', label: 'Last 7 days' },
	{ value: '30', label: 'Last 30 days' },
	{ value: '90', label: 'Last 90 days' }
];

export const sinceDays = (days: number, now = Date.now()) => new Date(now - days * 86_400_000).toISOString();
