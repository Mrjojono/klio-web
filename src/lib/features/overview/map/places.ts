import type { ApiResponse } from '#lib/api/types.ts';

export type Places = ApiResponse<'/api/analytics/places', 'get'>;
type Place = Places['places'][number];
export type LatLng = [number, number];

export type Marker = {
	place: Place;
	at: LatLng;
	/** Ville inconnue : cercle posé au centre du pays, sans prétendre à une position. */
	countryOnly: boolean;
	radius: number;
};

/** Surface du cercle proportionnelle aux clics ; assez grand pour rester cliquable. */
export const radiusFor = (clicks: number, max: number) => Math.max(5, 28 * Math.sqrt(clicks / Math.max(1, max)));

/** Cercles à poser, les plus grands d'abord : les petits restent visibles et cliquables par-dessus. */
export function toMarkers(places: Place[], centers: ReadonlyMap<string, LatLng>): Marker[] {
	const max = Math.max(1, ...places.map((p) => p.clicks));
	return places
		.flatMap((place): Marker[] => {
			const countryOnly = place.latitude == null || place.longitude == null;
			const at: LatLng | undefined = countryOnly ? centers.get(place.countryCode ?? '') : [place.latitude!, place.longitude!];
			return at ? [{ place, at, countryOnly, radius: radiusFor(place.clicks, max) }] : [];
		})
		.sort((a, b) => b.place.clicks - a.place.clicks);
}

export const placeName = (p: Place) => [p.city, p.country ?? p.countryCode].filter(Boolean).join(', ') || 'Unknown';
