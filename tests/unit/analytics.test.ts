import { areaKm2, circle, distanceKm, formatArea, MAX_POINTS, parseArea, sample } from '#lib/features/overview/map/area.ts';
import { describe, expect, it } from 'bun:test';
import { credits } from '#lib/features/overview/credits.ts';
import { parsePosition, showPosition } from '#lib/features/places/position.ts';
import { filterHref, isCurrent, parseState, periodLabel, toQuery, toSearch, valueLabel } from '#lib/features/overview/filters.ts';
import { byCountry, cityShare, frame, liveAt, located, placeName, rows, type CountryShape } from '#lib/features/overview/map/places.ts';
import { spikesByBucket } from '#lib/features/overview/spikes.ts';

const parse = (search: string) => parseState(new URLSearchParams(search));

describe('analytics filters in the URL', () => {
	it('falls back to 7 days on bad values', () => {
		for (const s of ['', 'days=oops', 'days=-3', 'days=99999', 'from=2026-02-01&to=2026-01-01', 'from=x&to=y']) expect(parse(s).days).toBe('7');
		expect(toSearch(parse(''))).toBe('');
	});
	it('keeps every filter through a round trip', () => {
		const s = 'days=30&includeBots=true&folderId=f&linkId=l&qrPlaceId=q&country=C%C3%B4te+d%27Ivoire&device=mobile';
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
	it('knows whether a period reaches now', () => {
		const now = new Date(2026, 0, 12, 9).getTime();
		expect(isCurrent(parse('days=30'), now)).toBe(true);
		expect(isCurrent(parse('from=2026-01-10&to=2026-01-12'), now)).toBe(true);
		expect(isCurrent(parse('from=2026-01-10&to=2026-01-11'), now)).toBe(false);
	});
	it('adds a filter to the current ones', () => expect(filterHref(parse('days=30&country=France'), 'utmSource', 'a&b')).toBe('/analytics?days=30&country=France&utmSource=a%26b'));
	it('sends filters to the API', () => expect(toQuery(parse('days=1&country=France'), 86_400_000)).toMatchObject({ from: new Date(0).toISOString(), includeBots: 'false', country: 'France', linkId: undefined }));
});

describe('labels and credits', () => {
	it('shows codes as words', () => {
		expect([valueLabel('cityRisk', 'high'), valueLabel('network', 'isp'), valueLabel('city', 'unknown'), valueLabel('city', 'high')]).toEqual(['Often wrong', 'Home / office', 'Unknown', 'high']);
	});
	it('credits only the databases in use', () => {
		expect(credits(['dbip', 'ip2location']).join()).toMatch(/DB-IP.*IP2Location/);
		expect(credits(['ipapi', 'other'])).toEqual([]);
	});
});

describe('position of a QR place', () => {
	it('reads pasted coordinates and Google Maps addresses', () => {
		for (const t of ['6.1375, 1.2123', '(6.1375,1.2123)', ' 6.1375 1.2123 ', 'https://www.google.com/maps/place/X/@6.1375,1.2123,15z/data=1']) expect(parsePosition(t)).toEqual({ latitude: 6.1375, longitude: 1.2123 });
		expect(parsePosition('-33.9, -70')).toEqual({ latitude: -33.9, longitude: -70 });
	});
	it('refuses anything else', () => {
		for (const t of ['', 'Lomé', '6.1', '91, 0', '0, 181', '1, 2, 3', '6,1375 1,2123']) expect(parsePosition(t)).toBeNull();
	});
	it('shows what it reads', () => expect(parsePosition(showPosition({ latitude: 6.123456789, longitude: -1.2 }))).toEqual({ latitude: 6.12346, longitude: -1.2 }));
});

describe('spike marks', () => {
	const spike = (startedAt: string, peakClicks: number) => ({ startedAt, peakClicks, link: { code: 'promo' } });
	const days = ['2026-01-10', '2026-01-11', '2026-01-12'].map((d) => `${d}T00:00:00.000Z`);
	it('falls in the bar where it started, the first bar if it started before', () => {
		const marks = spikesByBucket(days, [spike('2026-01-11T23:59:00Z', 100), spike('2026-01-11T00:00:00Z', 500), spike('2026-01-09T10:00:00Z', 200), spike('2026-01-12T08:00:00Z', 1)]);
		expect([...marks].map(([i, s]) => [i, s.map((x) => x.peakClicks)]).sort()).toEqual([[0, [200]], [1, [500, 100]], [2, [1]]]);
	});
	it('accepts an empty chart', () => expect(spikesByBucket([], [spike(days[0]!, 1)]).size).toBe(0));
});

describe('map outlines', () => {
	it('never draws a line across the whole map, and centers Russia in Russia', async () => {
		const { features } = await Bun.file(new URL('../../src/lib/features/overview/map/countries.json', import.meta.url)).json();
		const jumps = features.flatMap((f: { properties: { code: string }; geometry: { coordinates: number[][][][] } }) =>
			f.geometry.coordinates.flat().flatMap((ring) => ring.slice(1).filter((p, i) => Math.abs(p[0]! - ring[i]![0]!) > 90).map(() => f.properties.code))
		);
		expect(jumps).toEqual([]);
		const [lat, lng] = features.find((f: { properties: { code: string } }) => f.properties.code === 'RU').properties.center;
		expect(lat > 55 && lat < 68 && lng > 80 && lng < 110).toBe(true);
	});
});

describe('map area', () => {
	const box: [number, number][] = [[-1, 5], [2, 5], [2, 7], [-1, 7]];
	it('goes to the address and back, refuses anything else', () => {
		expect(formatArea(box)).toBe('-1,5;2,5;2,7;-1,7');
		expect(parseArea(formatArea(box))).toEqual(box);
		expect(formatArea([[190.123, 99], [0, 0], [0, 0], [1, 1]])).toBe('180,85;0,0;1,1');
		for (const bad of [null, '', '1,1;2,2', 'a,b;1,1;2,2']) expect(parseArea(bad)).toEqual([]);
		expect(parseState(new URLSearchParams('area=1,1;2')).area).toBe('');
		expect(parseState(new URLSearchParams(toSearch({ ...parseState(new URLSearchParams()), area: formatArea(box) }))).area).toBe(formatArea(box));
	});
	it('measures the ground', () => {
		expect(distanceKm([2.35, 48.85], [4.85, 45.75])).toBeCloseTo(392, -1);
		const km = 100;
		expect(circle([1.2, 6.1], km).every((p) => Math.abs(distanceKm([1.2, 6.1], p) - km) < 0.01)).toBe(true);
		expect(areaKm2(circle([1.2, 6.1], km)) / (Math.PI * km ** 2)).toBeCloseTo(1, 1);
	});
	it('keeps a freehand line within the API limit', () => {
		expect(sample(Array.from({ length: 900 }, (_, i) => i)).length).toBeLessThanOrEqual(MAX_POINTS);
	});
});

describe('map places', () => {
	const place = (clicks: number, extra = {}) => ({ countryCode: 'FR', country: 'France', city: null, latitude: null, longitude: null, clicks, ...extra });
	const paris = place(9, { city: 'Paris', latitude: 48.9, longitude: 2.4 });
	const togo = place(4, { countryCode: 'TG', country: 'Togo' });
	const shapes = new Map<string, CountryShape>([
		['FR', { center: [2.5, 46.6], bbox: [-5, 42, 8, 51] }],
		['TG', { center: [1, 8.5], bbox: [0, 6, 2, 11] }]
	]);
	it('adds up the cities of a country, the largest first', () => {
		expect(byCountry([togo, place(1), paris]).map((p) => [p.country, p.clicks, p.city])).toEqual([['France', 10, null], ['Togo', 4, null]]);
	});
	it('puts a circle only where the position is known, zero included', () => {
		expect(located([place(1), paris]).map((p) => [p.id, p.at])).toEqual([[1, [2.4, 48.9]]]);
		expect(located([place(1, { latitude: 0, longitude: 0 })])[0]!.at).toEqual([0, 0]);
	});
	it('lists countries, then the cities of the chosen one', () => {
		expect(rows([paris, togo], undefined, shapes).map((r) => [r.label, r.at])).toEqual([['France', [2.5, 46.6]], ['Togo', [1, 8.5]]]);
		expect(rows([place(1), paris], 'France', shapes).map((r) => [r.label, r.clicks, r.at])).toEqual([['Paris', 9, [2.4, 48.9]], ['City unknown', 1, null]]);
	});
	it('frames the countries that have clicks', () => {
		expect(frame(['FR', 'TG', 'ZZ', null], shapes)).toEqual([-5, 6, 8, 51]);
		expect(frame(['ZZ'], shapes)).toBeNull();
	});
	it('says how many clicks have a city', () => {
		expect(cityShare([paris, place(1)])).toBe(0.9);
		expect(cityShare([])).toBe(0);
	});
	it('lights a live click at its position, else at the center of its country', () => {
		expect(liveAt({ position: { latitude: 0, longitude: 1.2 }, click: { countryCode: 'FR' } }, shapes)).toEqual([1.2, 0]);
		expect(liveAt({ position: null, click: { countryCode: 'FR' } }, shapes)).toEqual([2.5, 46.6]);
		expect(liveAt({ position: null, click: { countryCode: null } }, shapes)).toBeNull();
	});
	it('names a place', () => {
		expect(placeName(place(1, { city: 'Paris' }))).toBe('Paris, France');
		expect(placeName(place(1))).toBe('France');
	});
});
