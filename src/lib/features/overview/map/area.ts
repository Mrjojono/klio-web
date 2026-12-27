import type { Bounds, LngLat } from './places.ts';

/** Zone d'analyse dessinée sur la carte. En texte dans l'URL et l'API : « lng,lat;lng,lat;… ». */
export type Tool = 'rectangle' | 'lasso' | 'circle';
/** Limite de l'API. */
export const MAX_POINTS = 64;
const EARTH_KM = 6371;
const rad = (deg: number) => (deg * Math.PI) / 180;
const POINT = /^-?\d{1,3}(\.\d{1,6})?,-?\d{1,2}(\.\d{1,6})?$/;

export function parseArea(text: string | null): LngLat[] {
	const parts = (text ?? '').split(';');
	return parts.length >= 3 && parts.length <= MAX_POINTS && parts.every((p) => POINT.test(p)) ? parts.map((p) => p.split(',').map(Number) as LngLat) : [];
}

/** Deux décimales (environ 1 km) : les positions des clics sont elles-mêmes arrondies à 11 km. */
export function formatArea(points: LngLat[]): string {
	const round = (n: number, max: number) => String(Math.round(Math.max(-max, Math.min(max, n)) * 100) / 100 + 0);
	const text = points.map(([lng, lat]) => `${round(lng, 180)},${round(lat, 85)}`).filter((p, i, all) => p !== all[i - 1]);
	return text.length >= 3 ? text.join(';') : '';
}

export function distanceKm([aLng, aLat]: LngLat, [bLng, bLat]: LngLat): number {
	const h = Math.sin(rad(bLat - aLat) / 2) ** 2 + Math.cos(rad(aLat)) * Math.cos(rad(bLat)) * Math.sin(rad(bLng - aLng) / 2) ** 2;
	return 2 * EARTH_KM * Math.asin(Math.min(1, Math.sqrt(h)));
}

/** Cercle réel au sol, en 48 points. */
export function circle([lng, lat]: LngLat, km: number): LngLat[] {
	const d = km / EARTH_KM;
	return Array.from({ length: 48 }, (_, i) => {
		const bearing = (i / 48) * 2 * Math.PI;
		const y = Math.asin(Math.sin(rad(lat)) * Math.cos(d) + Math.cos(rad(lat)) * Math.sin(d) * Math.cos(bearing));
		const x = rad(lng) + Math.atan2(Math.sin(bearing) * Math.sin(d) * Math.cos(rad(lat)), Math.cos(d) - Math.sin(rad(lat)) * Math.sin(y));
		return [(x * 180) / Math.PI, (y * 180) / Math.PI];
	});
}

/** Garde au plus `max` points, répartis le long du tracé. */
export function sample<T>(points: T[], max = MAX_POINTS - 4): T[] {
	if (points.length <= max) return points;
	return Array.from({ length: max }, (_, i) => points[Math.floor((i * points.length) / max)]!);
}

/** Surface au sol en km². */
export function areaKm2(points: LngLat[]): number {
	const sum = points.reduce((n, [lng, lat], i) => {
		const [nextLng, nextLat] = points[(i + 1) % points.length]!;
		return n + rad(nextLng - lng) * (2 + Math.sin(rad(lat)) + Math.sin(rad(nextLat)));
	}, 0);
	return Math.abs((sum * EARTH_KM ** 2) / 2);
}

export const areaBounds = (points: LngLat[]): Bounds => {
	const [x, y] = [points.map((p) => p[0]), points.map((p) => p[1])];
	return [Math.min(...x), Math.min(...y), Math.max(...x), Math.max(...y)];
};
