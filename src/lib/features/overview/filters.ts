import { NETWORK_LABEL } from '#lib/features/links/clickMeta.ts';
import { RANGES, sinceDays } from './api.ts';
import { parseArea } from './map/area.ts';
import type { Overview } from './types.ts';

export type Dimension = keyof Overview['breakdowns'];

export const DIMENSION_LABEL: Record<Dimension, string> = {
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
	utmSource: 'UTM sources',
	utmMedium: 'UTM mediums',
	utmCampaign: 'UTM campaigns',
	cityRisk: 'City reliability'
};

/** Nom au singulier, pour les filtres actifs. */
export const FILTER_LABEL: Record<Dimension, string> = {
	country: 'Country',
	city: 'City',
	region: 'Region',
	refererHost: 'Referrer',
	device: 'Device',
	browser: 'Browser',
	os: 'System',
	language: 'Language',
	asOrg: 'Network',
	network: 'Network type',
	variant: 'Variant',
	utmSource: 'UTM source',
	utmMedium: 'UTM medium',
	utmCampaign: 'UTM campaign',
	cityRisk: 'City'
};
const CITY_RISK_LABEL: Record<string, string> = { low: 'Fairly reliable', medium: 'Uncertain', high: 'Often wrong' };

/** Valeur d'une dimension telle qu'on la montre. */
export function valueLabel(dimension: Dimension, value: string): string {
	if (!value || value === 'unknown') return 'Unknown';
	if (dimension === 'network') return NETWORK_LABEL[value] ?? value;
	return dimension === 'cityRisk' ? (CITY_RISK_LABEL[value] ?? value) : value;
}
/** Filtres qui tiennent en une valeur, hors dimensions. */
export type ScopeKey = 'linkId' | 'area' | 'qrPlaceId';
/** Tout enlever sauf la période, le dossier et la campagne. */
export const NO_FILTERS = { linkId: '', area: '', qrPlaceId: '', dimensions: {} } satisfies Partial<AnalyticsState>;

const DIMENSIONS = Object.keys(FILTER_LABEL) as Dimension[];

export type AnalyticsState = {
	/** Nombre de jours, ou `custom` avec `from` et `to`. */
	days: string;
	/** Jours locaux AAAA-MM-JJ, bornes incluses. */
	from: string;
	to: string;
	includeBots: boolean;
	folderId: string;
	campaignId: string;
	linkId: string;
	/** Lieu où un QR code est posé. */
	qrPlaceId: string;
	/** Zone dessinée sur la carte (voir map/area.ts) ; vide : partout. */
	area: string;
	dimensions: Partial<Record<Dimension, string>>;
};

type Params = { get(name: string): string | null };
const DAY = /^\d{4}-\d{2}-\d{2}$/;

/** L'état des analytics vit dans l'URL : partageable, et le bouton Retour fonctionne. */
export function parseState(params: Params): AnalyticsState {
	const day = (name: string) => (DAY.test(params.get(name) ?? '') ? params.get(name)! : '');
	const [from, to] = [day('from'), day('to')];
	const custom = Boolean(from && to && from <= to);
	const days = Number(params.get('days'));
	const dimensions: AnalyticsState['dimensions'] = {};
	for (const d of DIMENSIONS) {
		const value = params.get(d);
		if (value) dimensions[d] = value;
	}
	return {
		days: custom ? 'custom' : String(Number.isInteger(days) && days > 0 && days <= 3650 ? days : 7),
		from: custom ? from : '',
		to: custom ? to : '',
		includeBots: params.get('includeBots') === 'true',
		folderId: params.get('folderId') ?? '',
		campaignId: params.get('campaignId') ?? '',
		linkId: params.get('linkId') ?? '',
		qrPlaceId: params.get('qrPlaceId') ?? '',
		area: parseArea(params.get('area')).length ? params.get('area')! : '',
		dimensions
	};
}

/** Paramètres d'URL, sans les valeurs par défaut. */
export function toSearch(s: AnalyticsState): string {
	const custom = s.days === 'custom';
	return new URLSearchParams(
		Object.entries({
			days: custom || s.days === '7' ? '' : s.days,
			from: custom ? s.from : '',
			to: custom ? s.to : '',
			includeBots: s.includeBots ? 'true' : '',
			folderId: s.folderId,
			campaignId: s.campaignId,
			linkId: s.linkId,
			qrPlaceId: s.qrPlaceId,
			area: s.area,
			...s.dimensions
		}).filter((e): e is [string, string] => Boolean(e[1]))
	).toString();
}

/** Page Analytics avec un filtre de plus. */
export const filterHref = (s: AnalyticsState, dimension: Dimension, value: string) =>
	`/analytics?${toSearch({ ...s, dimensions: { ...s.dimensions, [dimension]: value } })}`;

/** Paramètres de l'API. Une période choisie couvre des jours locaux entiers. */
export function toQuery(s: AnalyticsState, now = Date.now()) {
	const midnight = (day: string, plus = 0) => {
		const [y, m, d] = day.split('-').map(Number);
		return new Date(y!, m! - 1, d! + plus);
	};
	const period =
		s.days === 'custom'
			? { from: midnight(s.from).toISOString(), to: new Date(Math.min(midnight(s.to, 1).getTime(), Math.max(now, midnight(s.from).getTime() + 1))).toISOString() }
			: { from: sinceDays(+s.days, now) };
	return {
		...period,
		includeBots: String(s.includeBots),
		folderId: s.folderId || undefined,
		campaignId: s.campaignId || undefined,
		linkId: s.linkId || undefined,
		qrPlaceId: s.qrPlaceId || undefined,
		area: s.area || undefined,
		...s.dimensions
	};
}

/** La période va-t-elle jusqu'à maintenant ? Sinon, un clic en direct n'y entre pas. */
export function isCurrent(s: AnalyticsState, now = Date.now()): boolean {
	if (s.days !== 'custom') return true;
	const [y, m, d] = s.to.split('-').map(Number);
	return new Date(y!, m! - 1, d! + 1).getTime() > now;
}

export function periodLabel(s: AnalyticsState): string {
	if (s.days !== 'custom') return RANGES.find((r) => r.value === s.days)?.label ?? `Last ${s.days} days`;
	const fmt = (day: string) => new Date(`${day}T12:00:00`).toLocaleDateString('en', { month: 'short', day: 'numeric', year: 'numeric' });
	return s.from === s.to ? fmt(s.from) : `${fmt(s.from)} – ${fmt(s.to)}`;
}
