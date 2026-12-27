import { api, unwrap } from '#lib/api/client.ts';
import { withWorkspace } from '#lib/api/workspace.ts';
import { browserZone } from '#lib/utils/timeZone.ts';
import type { OverviewQuery } from './types.ts';

export const getOverview = (query: Partial<OverviewQuery> = {}) =>
	unwrap(api.GET('/api/overview', { params: { query: { tz: browserZone(), ...query } as OverviewQuery } }));

/** Périodes proposées dans la console (jours). */
export const RANGES = [
	{ value: '1', label: 'Last 24 hours' },
	{ value: '7', label: 'Last 7 days' },
	{ value: '30', label: 'Last 30 days' },
	{ value: '90', label: 'Last 90 days' },
	{ value: '365', label: 'Last 12 months' }
];

export const sinceDays = (days: number, now = Date.now()) => new Date(now - days * 86_400_000).toISOString();

type Period = { from?: string; to?: string; includeBots?: string; folderId?: string; campaignId?: string; linkId?: string; qrPlaceId?: string; area?: string };

/** Répartition complète d'une dimension, par pages (« See all »). */
export const getBreakdown = (query: Period & { dimension: string; limit?: number; offset?: number }) =>
	unwrap(api.GET('/api/analytics/breakdown', { params: { query: query as never } }));

/** Conversions selon l'origine du clic, par pages. */
export const getConversionsBy = (query: Period & { dimension: string; limit?: number; offset?: number }) =>
	unwrap(api.GET('/api/analytics/conversions', { params: { query: query as never } }));

/** Lieux des clics, pour la carte. */
export const getPlaces = (query: Period) => unwrap(api.GET('/api/analytics/places', { params: { query: query as never } }));

/** Même répartition en fichier, avec les mêmes filtres. */
export const breakdownCsvUrl = (query: Record<string, string | undefined>) => csvUrl('breakdown', query);

/** Fichier CSV d'une répartition, des lieux ou des clics, avec les filtres de la page. */
export function csvUrl(kind: 'breakdown' | 'places' | 'clicks', query: Record<string, string | undefined>) {
	const params = new URLSearchParams();
	for (const [k, v] of Object.entries(query)) if (v) params.set(k, v);
	return withWorkspace(`/api/analytics/${kind}.csv?${params}`);
}

/** Liens classés par clics, par pages. */
export const getTopLinks = (query: Period & { limit?: number; offset?: number }) =>
	unwrap(api.GET('/api/analytics/top-links', { params: { query: query as never } }));

/** Pagination par décalage, au format curseur de `paged()` (le curseur est le décalage suivant). */
export function offsetPage<T>(load: (offset: number, limit: number) => Promise<{ items: T[]; hasMore: boolean }>, limit = 50) {
	return async (cursor?: string) => {
		const offset = Number(cursor ?? 0);
		const page = await load(offset, limit);
		return { items: page.items, nextCursor: page.hasMore ? String(offset + limit) : null };
	};
}
