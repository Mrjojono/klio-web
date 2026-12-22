import { describe, expect, it } from 'bun:test';
import { filterHref, parseState, periodLabel, toQuery, toSearch } from '#lib/features/overview/filters.ts';
import { placeName, radiusFor, toMarkers } from '#lib/features/overview/map/places.ts';

const parse = (search: string) => parseState(new URLSearchParams(search));

describe('analytics filters in the URL', () => {
	it('falls back to 7 days on bad values', () => {
		for (const s of ['', 'days=oops', 'days=-3', 'days=99999', 'from=2026-02-01&to=2026-01-01', 'from=x&to=y']) expect(parse(s).days).toBe('7');
		expect(toSearch(parse(''))).toBe('');
	});
	it('keeps every filter through a round trip', () => {
		const s = 'days=30&includeBots=true&folderId=f&linkId=l&country=C%C3%B4te+d%27Ivoire&device=mobile';
		expect(parse(toSearch(parse(s)))).toEqual(parse(s));
		expect(parse(s).dimensions).toEqual({ country: "Côte d'Ivoire", device: 'mobile' });
	});
	it('ignores parameters it does not know', () => expect(toSearch(parse('evil=1&country=France'))).toBe('country=France'));
	it('covers whole local days, never the future', () => {
		const s = parse('from=2026-01-10&to=2026-01-12');
		expect(periodLabel(s)).toBe('Jan 10, 2026 – Jan 12, 2026');
		const q = toQuery(s, new Date(2026, 5, 1).getTime());
		expect(q.from).toBe(new Date(2026, 0, 10).toISOString());
		expect((q as { to: string }).to).toBe(new Date(2026, 0, 13).toISOString());
		const now = new Date(2026, 0, 12, 9).getTime();
		expect((toQuery(s, now) as { to: string }).to).toBe(new Date(now).toISOString());
	});
	it('adds a filter to the current ones', () => expect(filterHref(parse('days=30&country=France'), 'utmSource', 'a&b')).toBe('/analytics?days=30&country=France&utmSource=a%26b'));
	it('sends filters to the API', () => expect(toQuery(parse('days=1&country=France'), 86_400_000)).toMatchObject({ from: new Date(0).toISOString(), includeBots: 'false', country: 'France', linkId: undefined }));
});

describe('map markers', () => {
	const place = (clicks: number, extra = {}) => ({ countryCode: 'FR', country: 'France', city: null, latitude: null, longitude: null, clicks, ...extra });
	const centers = new Map<string, [number, number]>([['FR', [46.6, 2.5]]]);
	it('puts a known city at its position, a country alone at its center, the largest below', () => {
		const markers = toMarkers([place(1), place(9, { city: 'Paris', latitude: 48.9, longitude: 2.4 })], centers);
		expect(markers.map((m) => [m.at, m.countryOnly])).toEqual([[[48.9, 2.4], false], [[46.6, 2.5], true]]);
	});
	it('accepts coordinates equal to zero, drops an unknown country', () => {
		expect(toMarkers([place(1, { latitude: 0, longitude: 0 })], centers)[0]!.at).toEqual([0, 0]);
		expect(toMarkers([place(1, { countryCode: 'ZZ' })], centers)).toEqual([]);
	});
	it('scales the area, not the radius', () => expect(radiusFor(25, 100)).toBe(14));
	it('names a place', () => {
		expect(placeName(place(1, { city: 'Paris' }))).toBe('Paris, France');
		expect(placeName(place(1))).toBe('France');
	});
});
