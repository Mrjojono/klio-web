import type { ApiResponse } from '#lib/api/types.ts';

export type Places = ApiResponse<'/api/analytics/places', 'get'>;
export type Place = Places['places'][number];
/** [longitude, latitude], l'ordre de GeoJSON et de MapLibre. */
export type LngLat = [number, number];
/** [ouest, sud, est, nord]. */
export type Bounds = [number, number, number, number];
export type CountryShape = { center: LngLat; bbox: Bounds };
export type CityPlace = Place & { id: number; at: LngLat };
export type Row = { key: string; label: string; clicks: number; place: Place; at: LngLat | null };

/** Clics par pays, du plus grand au plus petit ; toutes les villes du pays y comptent. */
export function byCountry(places: Place[]): Place[] {
	const totals = new Map<string, Place>();
	for (const p of places) {
		const key = p.countryCode ?? p.country ?? '';
		if (!key) continue;
		const known = totals.get(key);
		if (known) known.clicks += p.clicks;
		else totals.set(key, { ...p, city: null, latitude: null, longitude: null });
	}
	return [...totals.values()].sort((a, b) => b.clicks - a.clicks);
}

/** Lieux ayant une vraie position. Les autres ne colorent que leur pays : pas de faux point sur la carte. */
export const located = (places: Place[]): CityPlace[] =>
	places.flatMap((p, id) => (p.latitude == null || p.longitude == null ? [] : [{ ...p, id, at: [p.longitude, p.latitude] as LngLat }]));

/** Liste à côté de la carte : les pays, ou les villes du pays filtré. */
export function rows(places: Place[], country: string | undefined, shapes: ReadonlyMap<string, CountryShape>): Row[] {
	if (!country) {
		return byCountry(places).map((place) => ({ key: place.countryCode ?? place.country ?? '', label: placeName(place), clicks: place.clicks, place, at: shapes.get(place.countryCode ?? '')?.center ?? null }));
	}
	return places
		.map((place, i) => ({ key: String(i), label: place.city ?? 'City unknown', clicks: place.clicks, place, at: place.latitude == null || place.longitude == null ? null : ([place.longitude, place.latitude] as LngLat) }))
		.sort((a, b) => b.clicks - a.clicks);
}

/** Cadre qui contient les pays donnés ; null s'ils sont inconnus. */
export function frame(codes: (string | null)[], shapes: ReadonlyMap<string, CountryShape>): Bounds | null {
	const boxes = codes.flatMap((c) => shapes.get(c ?? '')?.bbox ?? []);
	if (!boxes.length) return null;
	const at = (i: number) => boxes.filter((_, k) => k % 4 === i);
	return [Math.min(...at(0)), Math.min(...at(1)), Math.max(...at(2)), Math.max(...at(3))];
}

/** Part des clics situés à une ville, de 0 à 1. */
export const cityShare = (places: Place[]) => {
	const total = places.reduce((n, p) => n + p.clicks, 0);
	return total ? places.reduce((n, p) => n + (p.city ? p.clicks : 0), 0) / total : 0;
};

/** Où montrer un clic en direct : sa position, sinon le centre de son pays, sinon nulle part. */
export function liveAt(e: { position?: { latitude: number; longitude: number } | null; click: { countryCode: string | null } }, shapes: ReadonlyMap<string, CountryShape>): LngLat | null {
	return e.position ? [e.position.longitude, e.position.latitude] : (shapes.get(e.click.countryCode ?? '')?.center ?? null);
}

export const placeName = (p: Pick<Place, 'city' | 'country' | 'countryCode'>) => [p.city, p.country ?? p.countryCode].filter(Boolean).join(', ') || 'Unknown';
