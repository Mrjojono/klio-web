import { describe, expect, it } from 'bun:test';
import { parseState, periodLabel, toQuery, toSearch } from '#lib/features/overview/filters.ts';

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
	it('sends filters to the API', () => expect(toQuery(parse('days=1&country=France'), 86_400_000)).toMatchObject({ from: new Date(0).toISOString(), includeBots: 'false', country: 'France', linkId: undefined }));
});
