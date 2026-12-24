import { describe, expect, it } from 'bun:test';
import { differsFromUtc, utcNote } from '../../src/lib/utils/timeZone.ts';

describe('time zone', () => {
	it('tells zones that read like UTC from the others', () => {
		expect(differsFromUtc('Africa/Lome')).toBe(false);
		expect(differsFromUtc('Asia/Tokyo')).toBe(true);
	});

	it('warns only when days are cut in UTC and the reader is elsewhere', () => {
		expect(utcNote('UTC', 'week', 'Asia/Tokyo')).toBe('Long periods are grouped by UTC week, not your local time.');
		expect(utcNote('Asia/Tokyo', 'day', 'Asia/Tokyo')).toBeNull();
		expect(utcNote('UTC', 'hour', 'Asia/Tokyo')).toBeNull();
		expect(utcNote('UTC', 'day', 'Africa/Lome')).toBeNull();
	});
});
