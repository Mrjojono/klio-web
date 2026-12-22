import { describe, expect, it } from 'bun:test';
import { nextPath } from '#lib/features/auth/next.ts';
import { verifyPath } from '#lib/features/landing/verify.ts';
import { filtersFrom } from '#lib/features/overview/filters.ts';

const next = (value: string) => nextPath(new URL(`https://k.example/login?next=${encodeURIComponent(value)}`));

describe('nextPath', () => {
	it('keeps local paths', () => expect(next('/links?tag=a')).toBe('/links?tag=a'));
	it('never leaves the site', () => {
		for (const url of ['https://evil.example', '//evil.example', '/\\evil.example', '/\t/evil.example', 'javascript:alert(1)']) expect(next(url)).toBe('/');
	});
});

describe('verifyPath', () => {
	it('accepts a code or a short link', () => {
		for (const v of ['promo', ' https://k.example/promo ', 'k.example/promo/?a=1#b']) expect(verifyPath(v)).toBe('/verify/promo');
	});
	it('refuses anything else', () => {
		for (const v of ['', '??', 'ab', 'https://k.example/a b']) expect(verifyPath(v)).toBeNull();
	});
});

it('filtersFrom falls back to 7 days and drops empty filters', () => {
	const { days, query } = filtersFrom(new URLSearchParams('days=oops&folderId=&linkId=l1'));
	expect(days).toBe(7);
	expect(query).toMatchObject({ includeBots: 'false', folderId: undefined, linkId: 'l1' });
});
