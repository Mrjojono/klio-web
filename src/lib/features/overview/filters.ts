import { sinceDays } from './api.ts';

/** Filtres d'analytics transmis dans l'URL des pages « See all ». */
export function filtersFrom(params: { get(name: string): string | null }) {
	const days = Number(params.get('days') ?? 7) || 7;
	return {
		days,
		query: {
			from: sinceDays(days),
			includeBots: params.get('includeBots') === 'true' ? 'true' : 'false',
			folderId: params.get('folderId') || undefined,
			campaignId: params.get('campaignId') || undefined,
			linkId: params.get('linkId') || undefined
		}
	};
}

export const DIMENSION_LABEL: Record<string, string> = {
	country: 'Countries',
	city: 'Cities',
	region: 'Regions',
	refererHost: 'Referrers',
	device: 'Devices',
	browser: 'Browsers',
	os: 'Operating systems',
	language: 'Languages',
	asOrg: 'Networks (ISP / organization)',
	network: 'Network types',
	variant: 'A/B variants',
	utmSource: 'UTM sources'
};
